import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { Pinecone } from "@pinecone-database/pinecone";
import { RagState } from "../state";

export async function retrievalAgent(state: RagState): Promise<Partial<RagState>> {
  console.log("\n🟡 [RetrievalAgent] Starting retrieval...");
  console.log(`   Query: "${state.userQuery}"`);
  console.log(`   k=${state.kValue}, namespace="${state.pineconeNamespace}"`);

  if (!state.userQuery) {
    return { error: "No query provided for retrieval.", stage: "idle" };
  }
  if (!state.pineconeNamespace) {
    return { error: "No document indexed yet. Please upload a document first.", stage: "idle" };
  }

  try {
    // ── STEP 1: EMBED THE QUERY ──────────────────────────────────────────────
    console.log("🔮 [RetrievalAgent] Embedding query...");

    const embedder = new GoogleGenerativeAIEmbeddings({
      model: "models/text-embedding-004",
      apiKey: process.env.GOOGLE_API_KEY,
    });

    const queryVector = await embedder.embedQuery(state.userQuery);
    console.log(`✅ [RetrievalAgent] Query embedded (dim: ${queryVector.length})`);

    // ── STEP 2: QUERY PINECONE ───────────────────────────────────────────────
    console.log(`🌲 [RetrievalAgent] Querying Pinecone (topK=${state.kValue})...`);

    const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
    const indexName = process.env.PINECONE_INDEX_NAME!;

    const index = pc.index(indexName).namespace(state.pineconeNamespace);

    const queryResponse = await index.query({
      vector: queryVector,
      topK: state.kValue,
      includeMetadata: true,
    });

    console.log(`✅ [RetrievalAgent] Retrieved ${queryResponse.matches.length} results`);

    if (queryResponse.matches.length > 0) {
      console.log(`   Top result score: ${queryResponse.matches[0].score?.toFixed(4)}`);
    }

    // ── STEP 3: FORMAT RESULTS ───────────────────────────────────────────────
    const retrievedContext = queryResponse.matches
      .map((match) => ({
        chunkId: match.id,
        text: (match.metadata?.text as string) || "",
        score: match.score || 0,
      }))
      .sort((a, b) => b.score - a.score);

    return {
      retrievedContext,
      stage: "idle",
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Retrieval failed";
    console.error("[RetrievalAgent] Error:", err);
    return { error: message, stage: "idle" };
  }
}
