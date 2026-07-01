import { StateGraph, START, END } from "@langchain/langgraph";
import { GraphAnnotation, RagState } from "./state";
import { ingestionAgent } from "./agents/ingestionAgent";
import { retrievalAgent } from "./agents/retrievalAgent";
import { generationAgent } from "./agents/generationAgent";

// ── Supervisor (Deterministic Router — NO LLM) ───────────────────────────────
function supervisorRouter(state: RagState): string {
  // Route to ingestion: document uploaded but not chunked yet
  if (state.uploadedDocument && state.chunks.length === 0) {
    console.log("🔀 [Supervisor] → ingest");
    return "ingest";
  }
  // Route to retrieval: query submitted but context not fetched
  if (state.userQuery && state.retrievedContext.length === 0) {
    console.log("🔀 [Supervisor] → retrieve");
    return "retrieve";
  }
  // Route to generation: context available but no answer yet
  if (state.retrievedContext.length > 0 && !state.finalAnswer) {
    console.log("🔀 [Supervisor] → generate");
    return "generate";
  }
  // All done
  console.log("🔀 [Supervisor] → end");
  return "end";
}

// ── Assemble the StateGraph ───────────────────────────────────────────────────
const graph = new StateGraph(GraphAnnotation)
  .addNode("ingestion", ingestionAgent)
  .addNode("retrieval", retrievalAgent)
  .addNode("generation", generationAgent)
  .addConditionalEdges(START, supervisorRouter, {
    ingest: "ingestion",
    retrieve: "retrieval",
    generate: "generation",
    end: END,
  })
  .addConditionalEdges("ingestion", supervisorRouter, {
    ingest: "ingestion",
    retrieve: "retrieval",
    generate: "generation",
    end: END,
  })
  .addConditionalEdges("retrieval", supervisorRouter, {
    ingest: "ingestion",
    retrieve: "retrieval",
    generate: "generation",
    end: END,
  })
  .addConditionalEdges("generation", supervisorRouter, {
    ingest: "ingestion",
    retrieve: "retrieval",
    generate: "generation",
    end: END,
  });

export const ragGraph = graph.compile();

// ── Helper: Run one full pipeline pass ──────────────────────────────────────
export async function runRagStep(state: RagState): Promise<RagState> {
  const result = await ragGraph.invoke(state);
  return result as RagState;
}
