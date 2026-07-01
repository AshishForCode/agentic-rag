import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Pinecone } from "@pinecone-database/pinecone";
import { RagState } from "../state";

export async function ingestionAgent(state: RagState): Promise<Partial<RagState>> {
  console.log("\n🔵 [IngestionAgent] Starting document ingestion...");

  if (!state.uploadedDocument) {
    return { error: "No document provided for ingestion.", stage: "idle" };
  }

  try {
    // ── STEP 1: CHUNKING ─────────────────────────────────────────────────────
    console.log(`📄 [IngestionAgent] Chunking document: "${state.uploadedDocument.fileName}"`);
    console.log(`   Chunk size: ${state.chunkSize}, Overlap: ${state.chunkOverlap}`);

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: state.chunkSize,
      chunkOverlap: state.chunkOverlap,
    });

    const rawChunks = await splitter.createDocuments([state.uploadedDocument.rawText]);

    const chunks = rawChunks.map((doc, i) => ({
      id: crypto.randomUUID(),
      text: doc.pageContent,
      chunkIndex: i,
    }));

    console.log(`✅ [IngestionAgent] Created ${chunks.length} chunks`);

    // ── STEP 2: EMBEDDING ────────────────────────────────────────────────────
    console.log(`\n🔮 [IngestionAgent] Generating embeddings for ${chunks.length} chunks...`);

    const embedder = new GoogleGenerativeAIEmbeddings({
      model: "models/text-embedding-004",
      apiKey: process.env.GOOGLE_API_KEY,
    });

    const embeddings: { chunkId: string; vector: number[] }[] = [];
    const BATCH_SIZE = 10;

    for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
      const batch = chunks.slice(i, i + BATCH_SIZE);
      const batchTexts = batch.map((c) => c.text);

      console.log(`   Embedding batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(chunks.length / BATCH_SIZE)}...`);
      const vectors = await embedder.embedDocuments(batchTexts);

      batch.forEach((chunk, j) => {
        embeddings.push({ chunkId: chunk.id, vector: vectors[j] });
      });

      // Small delay between batches to respect rate limits
      if (i + BATCH_SIZE < chunks.length) {
        await new Promise((r) => setTimeout(r, 200));
      }
    }

    console.log(`✅ [IngestionAgent] Generated ${embeddings.length} embeddings (dim: ${embeddings[0]?.vector.length})`);

    // ── STEP 3: PINECONE STORAGE ─────────────────────────────────────────────
    console.log(`\n🌲 [IngestionAgent] Upserting to Pinecone...`);

    const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
    const indexName = process.env.PINECONE_INDEX_NAME!;

    const sanitizedName = state.uploadedDocument.fileName
      .replace(/[^a-zA-Z0-9]/g, "-")
      .toLowerCase()
      .slice(0, 40);
    const namespace = `doc-${sanitizedName}-${Date.now()}`;

    const index = pc.index(indexName).namespace(namespace);

    // Upsert in batches of 100
    const UPSERT_BATCH = 100;
    for (let i = 0; i < embeddings.length; i += UPSERT_BATCH) {
      const batch = embeddings.slice(i, i + UPSERT_BATCH);
      const vectors = batch.map((emb) => {
        const chunk = chunks.find((c) => c.id === emb.chunkId)!;
        return {
          id: emb.chunkId,
          values: emb.vector,
          metadata: {
            text: chunk.text,
            chunkIndex: chunk.chunkIndex,
            fileName: state.uploadedDocument!.fileName,
          },
        };
      });
      await index.upsert({ records: vectors } as Parameters<typeof index.upsert>[0]);
    }

    console.log(`✅ [IngestionAgent] Upserted ${embeddings.length} vectors to namespace: "${namespace}"`);

    return {
      chunks,
      embeddings,
      pineconeNamespace: namespace,
      stage: "idle",
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Ingestion failed";
    console.error("[IngestionAgent] Error:", err);
    return { error: message, stage: "idle" };
  }
}
