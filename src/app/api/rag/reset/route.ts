import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { RagState } from "@/lib/rag/state";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const blankState: RagState = {
    sessionId: crypto.randomUUID(),
    userId: session.user.id,
    stage: "idle",
    uploadedDocument: null,
    chunks: [],
    embeddings: [],
    pineconeNamespace: null,
    userQuery: null,
    retrievedContext: [],
    kValue: 3,
    chunkSize: 500,
    chunkOverlap: 50,
    finalAnswer: null,
    error: null,
  };

  return NextResponse.json({ state: blankState });
}
