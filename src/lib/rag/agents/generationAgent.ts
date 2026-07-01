import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { RagState } from "../state";

export async function generationAgent(state: RagState): Promise<Partial<RagState>> {
  console.log("\n🟢 [GenerationAgent] Starting generation...");

  if (!state.userQuery) {
    return { error: "No query provided for generation.", stage: "idle" };
  }
  if (!state.retrievedContext || state.retrievedContext.length === 0) {
    return { error: "No context retrieved. Please run retrieval first.", stage: "idle" };
  }

  try {
    // ── STEP 1: BUILD THE PROMPT ─────────────────────────────────────────────
    const contextSection = state.retrievedContext
      .map((ctx, i) => `Chunk ${i + 1} (score: ${ctx.score.toFixed(4)}):\n${ctx.text}`)
      .join("\n\n---\n\n");

    const prompt = `You are a helpful assistant. Answer the user's question strictly based on the provided context. If the answer is not clearly found in the context, say so explicitly.

CONTEXT:
${contextSection}

QUESTION: ${state.userQuery}

ANSWER:`;

    console.log(`📝 [GenerationAgent] Prompt length: ${prompt.length} chars`);

    // ── STEP 2: CALL GEMINI (exactly 1 LLM call) ─────────────────────────────
    console.log("✨ [GenerationAgent] Calling Gemini 2.5 Flash...");

    const llm = new ChatGoogleGenerativeAI({
      model: "gemini-2.5-flash",
      temperature: 0.2,
      apiKey: process.env.GOOGLE_API_KEY,
    });

    // Use _generate which is the internal method available on all LangChain chat models
    const messages = [[{ role: "user" as const, content: prompt }]];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const response = await (llm as any)._generate(messages[0], {});

    const finalAnswer: string =
      response?.generations?.[0]?.text ||
      response?.generations?.[0]?.message?.content ||
      "Unable to generate an answer from the provided context.";

    console.log(`✅ [GenerationAgent] Answer generated: "${finalAnswer.slice(0, 100)}..."`);

    return {
      finalAnswer,
      stage: "complete",
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Generation failed";
    console.error("[GenerationAgent] Error:", err);
    return { error: message, stage: "idle" };
  }
}
