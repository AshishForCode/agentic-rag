import { Annotation } from "@langchain/langgraph";

// ── Document types ───────────────────────────────────────────────────────────
interface UploadedDocument {
  fileName: string;
  rawText: string;
  mimeType: string;
}

interface Chunk {
  id: string;
  text: string;
  chunkIndex: number;
}

interface Embedding {
  chunkId: string;
  vector: number[];
}

interface RetrievedContext {
  chunkId: string;
  text: string;
  score: number;
}

// ── LangGraph State Annotation ───────────────────────────────────────────────
export const GraphAnnotation = Annotation.Root({
  sessionId: Annotation<string>({
    reducer: (_, next) => next,
    default: () => "",
  }),
  userId: Annotation<string>({
    reducer: (_, next) => next,
    default: () => "",
  }),
  stage: Annotation<"idle" | "ingesting" | "retrieving" | "generating" | "complete">({
    reducer: (_, next) => next,
    default: () => "idle",
  }),

  uploadedDocument: Annotation<UploadedDocument | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),

  chunks: Annotation<Chunk[]>({
    reducer: (_, next) => next,
    default: () => [],
  }),
  embeddings: Annotation<Embedding[]>({
    reducer: (_, next) => next,
    default: () => [],
  }),
  pineconeNamespace: Annotation<string | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),

  userQuery: Annotation<string | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),
  retrievedContext: Annotation<RetrievedContext[]>({
    reducer: (_, next) => next,
    default: () => [],
  }),

  kValue: Annotation<number>({
    reducer: (_, next) => next,
    default: () => 3,
  }),
  chunkSize: Annotation<number>({
    reducer: (_, next) => next,
    default: () => 500,
  }),
  chunkOverlap: Annotation<number>({
    reducer: (_, next) => next,
    default: () => 50,
  }),

  finalAnswer: Annotation<string | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),
  error: Annotation<string | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),
});

// ── Inferred type ────────────────────────────────────────────────────────────
export type RagState = typeof GraphAnnotation.State;
