import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { runRagStep } from "@/lib/rag/graph";
import { RagState } from "@/lib/rag/state";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pdfParseModule: any;

async function getPdfParse() {
  if (!pdfParseModule) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    pdfParseModule = await import("pdf-parse") as any;
  }
  return pdfParseModule;
}

export async function POST(req: NextRequest) {
  // Auth check
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const fileName = file.name;
    const mimeType = file.type;
    const buffer = Buffer.from(await file.arrayBuffer());

    let rawText = "";

    if (fileName.endsWith(".pdf") || mimeType === "application/pdf") {
      const pdfMod = await getPdfParse();
      const parser = new pdfMod.PDFParse({ data: buffer });
      await parser.load();
      rawText = await parser.getText();
    } else if (
      fileName.endsWith(".txt") ||
      mimeType === "text/plain" ||
      mimeType === ""
    ) {
      rawText = buffer.toString("utf-8");
    } else {
      return NextResponse.json(
        { error: "Unsupported file type. Please upload a .pdf or .txt file." },
        { status: 400 }
      );
    }

    if (!rawText.trim()) {
      return NextResponse.json(
        { error: "The document appears to be empty or unreadable." },
        { status: 400 }
      );
    }

    // Build initial state
    const chunkSize = parseInt(formData.get("chunkSize") as string) || 500;
    const chunkOverlap = parseInt(formData.get("chunkOverlap") as string) || 50;
    const kValue = parseInt(formData.get("kValue") as string) || 3;

    const initialState: RagState = {
      sessionId: crypto.randomUUID(),
      userId: session.user.id,
      stage: "idle",
      uploadedDocument: { fileName, rawText, mimeType },
      chunks: [],
      embeddings: [],
      pineconeNamespace: null,
      userQuery: null,
      retrievedContext: [],
      kValue,
      chunkSize,
      chunkOverlap,
      finalAnswer: null,
      error: null,
    };

    // Run ingestion pipeline
    const updatedState = await runRagStep(initialState);

    if (updatedState.error) {
      return NextResponse.json({ error: updatedState.error }, { status: 500 });
    }

    // Save progress (fire-and-forget)
    const userId = session.user.id;
    const chunkCount = updatedState.chunks.length;
    const embeddingCount = updatedState.embeddings.length;

    Promise.all([
      prisma.learningProgress.create({
        data: {
          userId,
          stepName: "chunking",
          metadata: JSON.stringify({ chunkCount, fileName }),
        },
      }),
      prisma.learningProgress.create({
        data: {
          userId,
          stepName: "embedding",
          metadata: JSON.stringify({ embeddingCount }),
        },
      }),
    ]).catch((e) => console.error("[upload] Progress save failed:", e));

    // Strip large embedding vectors from response to keep payload small
    const responseState = {
      ...updatedState,
      embeddings: updatedState.embeddings.map((e) => ({
        chunkId: e.chunkId,
        vector: e.vector.slice(0, 16), // Send only first 16 dims for visualization
      })),
    };

    return NextResponse.json({ state: responseState });
  } catch (err) {
    console.error("[upload] Unexpected error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred during document processing." },
      { status: 500 }
    );
  }
}
