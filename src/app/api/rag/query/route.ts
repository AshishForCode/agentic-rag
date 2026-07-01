import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { runRagStep } from "@/lib/rag/graph";
import { RagState } from "@/lib/rag/state";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { userQuery, currentState } = body as {
      userQuery: string;
      currentState: RagState;
    };

    if (!userQuery?.trim()) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }
    if (!currentState) {
      return NextResponse.json({ error: "Current state is required" }, { status: 400 });
    }

    // Set up state for retrieval
    const stateForRetrieval: RagState = {
      ...currentState,
      userQuery: userQuery.trim(),
      retrievedContext: [], // Clear previous context
      finalAnswer: null,
      error: null,
    };

    // Run retrieval
    const afterRetrieval = await runRagStep(stateForRetrieval);

    if (afterRetrieval.error) {
      return NextResponse.json({ error: afterRetrieval.error }, { status: 500 });
    }

    // Run generation
    const afterGeneration = await runRagStep(afterRetrieval);

    if (afterGeneration.error) {
      return NextResponse.json({ error: afterGeneration.error }, { status: 500 });
    }

    // Save progress (fire-and-forget)
    const userId = session.user.id;
    Promise.all([
      prisma.learningProgress.create({
        data: {
          userId,
          stepName: "retrieval",
          metadata: JSON.stringify({
            kValue: currentState.kValue,
            resultCount: afterRetrieval.retrievedContext.length,
            query: userQuery.slice(0, 100),
          }),
        },
      }),
      prisma.learningProgress.create({
        data: {
          userId,
          stepName: "generation",
          metadata: JSON.stringify({
            queryLength: userQuery.length,
            answerLength: afterGeneration.finalAnswer?.length ?? 0,
          }),
        },
      }),
    ]).catch((e) => console.error("[query] Progress save failed:", e));

    return NextResponse.json({ state: afterGeneration });
  } catch (err) {
    console.error("[query] Unexpected error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred during query processing." },
      { status: 500 }
    );
  }
}
