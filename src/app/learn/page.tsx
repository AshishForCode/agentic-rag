"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { RagState } from "@/lib/rag/state";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import ErrorBanner from "@/components/ui/ErrorBanner";

type Step = 1 | 2 | 3 | 4;
type StepStatus = "locked" | "active" | "complete";

const INITIAL_STATE: Partial<RagState> = {
  chunks: [],
  embeddings: [],
  pineconeNamespace: null,
  userQuery: null,
  retrievedContext: [],
  finalAnswer: null,
  kValue: 3,
  chunkSize: 500,
  chunkOverlap: 50,
  error: null,
};

export default function LearnPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [ragState, setRagState] = useState<Partial<RagState>>(INITIAL_STATE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Upload
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Step 2: Params
  const [chunkSize, setChunkSize] = useState(500);
  const [chunkOverlap, setChunkOverlap] = useState(50);
  const [kValue, setKValue] = useState(3);

  // Step 3: Query
  const [query, setQuery] = useState("");

  if (status === "unauthenticated") {
    router.push("/login");
    return null;
  }

  function getStepStatus(step: Step): StepStatus {
    if (step < currentStep) return "complete";
    if (step === currentStep) return "active";
    return "locked";
  }

  function StepIndicator({ step, label }: { step: Step; label: string }) {
    const st = getStepStatus(step);
    return (
      <div style={styles.stepIndicator}>
        <div
          style={{
            ...styles.stepDot,
            background:
              st === "complete"
                ? "linear-gradient(135deg, #10b981, #06b6d4)"
                : st === "active"
                ? "linear-gradient(135deg, #3b82f6, #8b5cf6)"
                : "rgba(100, 116, 139, 0.3)",
            border:
              st === "active"
                ? "2px solid rgba(59, 130, 246, 0.5)"
                : "2px solid transparent",
            boxShadow: st === "active" ? "0 0 16px rgba(59, 130, 246, 0.4)" : "none",
          }}
        >
          {st === "complete" ? "✓" : st === "active" ? (
            <span style={{ fontSize: "0.75rem" }}>{step}</span>
          ) : (
            <span style={{ fontSize: "0.75rem", opacity: 0.5 }}>{step}</span>
          )}
        </div>
        <span
          style={{
            ...styles.stepLabel,
            color: st === "locked" ? "#475569" : "#f1f5f9",
            fontWeight: st === "active" ? 600 : 400,
          }}
        >
          {label}
        </span>
      </div>
    );
  }

  // ── Step 1: Upload Document ──────────────────────────────────────────────
  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) setSelectedFile(file);
  }

  async function handleUpload() {
    if (!selectedFile) return;
    setError(null);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("chunkSize", chunkSize.toString());
      formData.append("chunkOverlap", chunkOverlap.toString());
      formData.append("kValue", kValue.toString());

      const res = await fetch("/api/rag/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Upload failed");
      }

      setRagState(data.state);
      setCurrentStep(2);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  // ── Step 3: Query ────────────────────────────────────────────────────────
  async function handleQuery() {
    if (!query.trim()) return;
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/rag/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userQuery: query,
          currentState: { ...ragState, kValue },
        }),
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Query failed");
      }

      setRagState(data.state);
      setCurrentStep(4);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Query failed");
    } finally {
      setLoading(false);
    }
  }

  // ── Reset ────────────────────────────────────────────────────────────────
  async function handleReset() {
    setLoading(true);
    try {
      const res = await fetch("/api/rag/reset", { method: "POST" });
      const data = await res.json();
      setRagState(data.state || INITIAL_STATE);
    } catch {}
    setSelectedFile(null);
    setQuery("");
    setCurrentStep(1);
    setError(null);
    setLoading(false);
  }

  // ── Build prompt string for display ─────────────────────────────────────
  function buildDisplayPrompt(): string {
    if (!ragState.retrievedContext?.length) return "";
    const ctx = ragState.retrievedContext
      .map((c, i) => `Chunk ${i + 1} (score: ${c.score.toFixed(4)}):\n${c.text}`)
      .join("\n\n---\n\n");
    return `SYSTEM: You are a helpful assistant. Answer strictly based on the provided context.\n\nCONTEXT:\n${ctx}\n\nQUESTION: ${ragState.userQuery}\n\nANSWER:`;
  }

  return (
    <div className="gradient-bg" style={{ minHeight: "100vh" }}>
      <div style={styles.page}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={{ margin: 0 }}>
            <span className="gradient-text" style={{ fontSize: "2rem", fontWeight: 800 }}>
              RAG Pipeline Explorer
            </span>
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "0.95rem", margin: "0.5rem 0 0" }}>
            Upload a document and watch each RAG step unfold in real time
          </p>
        </div>

        {/* Step Progress Bar */}
        <div style={styles.progressBar}>
          <StepIndicator step={1} label="Upload" />
          <div style={styles.progressLine} />
          <StepIndicator step={2} label="Chunks & Embeddings" />
          <div style={styles.progressLine} />
          <StepIndicator step={3} label="Ask a Question" />
          <div style={styles.progressLine} />
          <StepIndicator step={4} label="Answer" />
        </div>

        {/* Error Banner */}
        {error && (
          <ErrorBanner
            message={error}
            onDismiss={() => setError(null)}
          />
        )}

        {/* ── STEP 1: UPLOAD ─────────────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="glass-card" style={styles.card}>
                <h2 style={styles.cardTitle}>
                  <span style={styles.stepNum}>01</span> Upload Your Document
                </h2>
                <p style={styles.cardDesc}>
                  Upload a PDF or plain text file. The app will chunk it, generate embeddings, and store them in Pinecone.
                </p>

                {/* Parameters (available before upload) */}
                <div style={styles.paramsGrid}>
                  <ParamSlider label="Chunk Size" value={chunkSize} min={100} max={1000} step={50}
                    onChange={setChunkSize} unit="chars" />
                  <ParamSlider label="Chunk Overlap" value={chunkOverlap} min={0} max={200} step={10}
                    onChange={setChunkOverlap} unit="chars" />
                </div>

                {/* Drop Zone */}
                <div
                  style={{
                    ...styles.dropZone,
                    borderColor: dragOver
                      ? "#3b82f6"
                      : selectedFile
                      ? "#10b981"
                      : "rgba(148, 163, 184, 0.2)",
                    background: dragOver
                      ? "rgba(59, 130, 246, 0.05)"
                      : selectedFile
                      ? "rgba(16, 185, 129, 0.05)"
                      : "transparent",
                  }}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileRef.current?.click()}
                >
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf,.txt"
                    style={{ display: "none" }}
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  />
                  {selectedFile ? (
                    <div style={styles.fileInfo}>
                      <span style={{ fontSize: "2rem" }}>📄</span>
                      <div>
                        <p style={{ color: "#10b981", fontWeight: 600, margin: 0 }}>{selectedFile.name}</p>
                        <p style={{ color: "#64748b", fontSize: "0.8rem", margin: 0 }}>
                          {(selectedFile.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div style={styles.dropContent}>
                      <span style={{ fontSize: "2.5rem" }}>📁</span>
                      <p style={{ color: "#94a3b8", margin: "0.5rem 0 0", fontWeight: 500 }}>
                        Drag & drop or click to select
                      </p>
                      <p style={{ color: "#475569", fontSize: "0.8rem", margin: "0.25rem 0 0" }}>
                        Supports .pdf and .txt
                      </p>
                    </div>
                  )}
                </div>

                <button
                  id="process-document-btn"
                  className="btn-primary"
                  onClick={handleUpload}
                  disabled={!selectedFile || loading}
                  style={{ alignSelf: "flex-start" }}
                >
                  {loading ? (
                    <><LoadingSpinner size="sm" color="white" /> Processing…</>
                  ) : (
                    "⚡ Process Document"
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {/* ── STEP 2: CHUNKS & EMBEDDINGS ─────────────────────────────── */}
          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="glass-card" style={styles.card}>
                <h2 style={styles.cardTitle}>
                  <span style={styles.stepNum}>02</span> Inspect Chunks & Embeddings
                </h2>
                <p style={styles.cardDesc}>
                  Your document was split into <strong style={{ color: "#06b6d4" }}>{ragState.chunks?.length}</strong> chunks and stored as{" "}
                  <strong style={{ color: "#8b5cf6" }}>768-dimensional</strong> vectors in Pinecone.
                </p>

                {/* Parameters */}
                <div style={styles.paramsGrid}>
                  <ParamSlider label="k — Results to Retrieve" value={kValue} min={1} max={10} step={1}
                    onChange={setKValue} unit="chunks" />
                </div>

                {/* Chunk Preview Grid */}
                <div>
                  <h3 style={styles.sectionTitle}>📄 Chunk Preview ({ragState.chunks?.length} total)</h3>
                  <div style={styles.chunkGrid}>
                    {ragState.chunks?.slice(0, 6).map((chunk) => (
                      <div key={chunk.id} className="glass-card" style={styles.chunkCard}>
                        <div style={styles.chunkIndex}>#{chunk.chunkIndex + 1}</div>
                        <p style={styles.chunkText}>{chunk.text.slice(0, 160)}…</p>
                      </div>
                    ))}
                  </div>
                  {(ragState.chunks?.length || 0) > 6 && (
                    <p style={{ color: "#64748b", fontSize: "0.8rem", marginTop: "0.5rem" }}>
                      + {(ragState.chunks?.length || 0) - 6} more chunks
                    </p>
                  )}
                </div>

                {/* Embeddings Snapshot */}
                <div>
                  <h3 style={styles.sectionTitle}>🔮 Embedding Snapshot (first 3 chunks, first 16 dims)</h3>
                  {ragState.embeddings?.slice(0, 3).map((emb, i) => (
                    <div key={emb.chunkId} style={styles.embeddingRow}>
                      <span style={{ color: "#64748b", fontSize: "0.75rem", width: "60px", flexShrink: 0 }}>
                        Chunk {i + 1}
                      </span>
                      <div style={styles.embeddingBars}>
                        {emb.vector.slice(0, 16).map((val, j) => (
                          <div
                            key={j}
                            style={{
                              ...styles.embeddingBar,
                              height: `${Math.abs(val) * 40 + 4}px`,
                              background: val > 0
                                ? `rgba(59, 130, 246, ${Math.min(Math.abs(val) * 3, 0.9)})`
                                : `rgba(139, 92, 246, ${Math.min(Math.abs(val) * 3, 0.9)})`,
                            }}
                            title={val.toFixed(4)}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  id="proceed-to-query-btn"
                  className="btn-primary"
                  onClick={() => setCurrentStep(3)}
                  style={{ alignSelf: "flex-start" }}
                >
                  Ask a Question →
                </button>
              </div>
            </motion.div>
          )}

          {/* ── STEP 3: QUERY ────────────────────────────────────────────── */}
          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="glass-card" style={styles.card}>
                <h2 style={styles.cardTitle}>
                  <span style={styles.stepNum}>03</span> Ask a Question
                </h2>
                <p style={styles.cardDesc}>
                  Your question will be embedded and compared against all{" "}
                  <strong style={{ color: "#06b6d4" }}>{ragState.chunks?.length}</strong> chunks.
                  The top <strong style={{ color: "#8b5cf6" }}>{kValue}</strong> most relevant will be sent to Gemini.
                </p>

                <div style={styles.field}>
                  <label htmlFor="query-input" style={styles.label}>Your Question</label>
                  <textarea
                    id="query-input"
                    className="input-field"
                    rows={3}
                    placeholder="Ask something about your document…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    disabled={loading}
                  />
                </div>

                <button
                  id="retrieve-generate-btn"
                  className="btn-primary"
                  onClick={handleQuery}
                  disabled={!query.trim() || loading}
                  style={{ alignSelf: "flex-start" }}
                >
                  {loading ? (
                    <><LoadingSpinner size="sm" color="white" /> Retrieving & Generating…</>
                  ) : (
                    "🔍 Retrieve & Generate →"
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {/* ── STEP 4: ANSWER ───────────────────────────────────────────── */}
          {currentStep === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                {/* Retrieved Chunks */}
                <div className="glass-card" style={styles.card}>
                  <h2 style={styles.cardTitle}>
                    <span style={styles.stepNum}>03</span> Retrieved Context
                  </h2>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {ragState.retrievedContext?.map((ctx, i) => (
                      <div key={ctx.chunkId} style={styles.retrievedChunk}>
                        <div style={styles.retrievedHeader}>
                          <span style={{ color: "#94a3b8", fontSize: "0.8rem" }}>Chunk #{i + 1}</span>
                          <span
                            className="badge"
                            style={{
                              background: `rgba(59, 130, 246, ${ctx.score * 0.3 + 0.1})`,
                              color: "#93c5fd",
                              border: "1px solid rgba(59, 130, 246, 0.3)",
                              padding: "0.15rem 0.5rem",
                              borderRadius: "9999px",
                              fontSize: "0.7rem",
                            }}
                          >
                            score: {ctx.score.toFixed(4)}
                          </span>
                        </div>
                        <p style={{ color: "#94a3b8", fontSize: "0.875rem", margin: 0, lineHeight: 1.6 }}>
                          {ctx.text.slice(0, 300)}{ctx.text.length > 300 ? "…" : ""}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Prompt Display */}
                  <div style={{ marginTop: "1rem" }}>
                    <h3 style={styles.sectionTitle}>📝 Prompt Sent to Gemini</h3>
                    <pre className="code-block" style={{ fontSize: "0.75rem", maxHeight: "240px", overflow: "auto" }}>
                      {buildDisplayPrompt()}
                    </pre>
                  </div>
                </div>

                {/* Final Answer */}
                <div className="glass-card" style={{ ...styles.card, borderColor: "rgba(16, 185, 129, 0.25)" }}>
                  <h2 style={styles.cardTitle}>
                    <span style={{ ...styles.stepNum, background: "linear-gradient(135deg, #10b981, #06b6d4)" }}>04</span>
                    Generated Answer
                  </h2>
                  <div style={styles.answerBox}>
                    <p style={{ color: "#f1f5f9", lineHeight: 1.8, margin: 0, whiteSpace: "pre-wrap" }}>
                      {ragState.finalAnswer}
                    </p>
                  </div>

                  <button
                    id="start-over-btn"
                    className="btn-ghost"
                    onClick={handleReset}
                    disabled={loading}
                    style={{ alignSelf: "flex-start" }}
                  >
                    🔄 Start Over
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Sub-component: Parameter Slider ─────────────────────────────────────────
function ParamSlider({
  label, value, min, max, step, onChange, unit,
}: {
  label: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; unit: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <label style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: 500 }}>{label}</label>
        <span style={{ fontSize: "0.875rem", color: "#3b82f6", fontWeight: 700 }}>
          {value} <span style={{ color: "#64748b", fontWeight: 400, fontSize: "0.75rem" }}>{unit}</span>
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────
const styles: Record<string, React.CSSProperties> = {
  page: {
    maxWidth: "860px",
    margin: "0 auto",
    padding: "3rem 1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "2rem",
  },
  header: {
    textAlign: "center",
  },
  progressBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0",
  },
  stepIndicator: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.4rem",
  },
  stepDot: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: 700,
    fontSize: "0.875rem",
    transition: "all 0.3s ease",
  },
  stepLabel: {
    fontSize: "0.7rem",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    textAlign: "center",
  },
  progressLine: {
    flex: 1,
    height: "1px",
    background: "rgba(148, 163, 184, 0.15)",
    margin: "0 0.5rem",
    marginBottom: "1.2rem",
    minWidth: "40px",
  },
  card: {
    padding: "2rem",
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem",
  },
  cardTitle: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    fontSize: "1.25rem",
    fontWeight: 700,
    margin: 0,
  },
  cardDesc: {
    fontSize: "0.9rem",
    color: "#94a3b8",
    margin: 0,
    lineHeight: 1.6,
  },
  stepNum: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "2rem",
    height: "2rem",
    borderRadius: "0.5rem",
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    color: "white",
    fontSize: "0.75rem",
    fontWeight: 800,
    flexShrink: 0,
  },
  paramsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "1.5rem",
    padding: "1.25rem",
    background: "rgba(15, 23, 42, 0.5)",
    borderRadius: "0.75rem",
    border: "1px solid rgba(148, 163, 184, 0.08)",
  },
  dropZone: {
    border: "2px dashed",
    borderRadius: "0.75rem",
    padding: "2.5rem",
    cursor: "pointer",
    transition: "all 0.2s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  dropContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.25rem",
    textAlign: "center",
  },
  fileInfo: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  },
  sectionTitle: {
    fontSize: "0.875rem",
    fontWeight: 600,
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    marginBottom: "0.75rem",
  },
  chunkGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: "0.75rem",
  },
  chunkCard: {
    padding: "1rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  chunkIndex: {
    fontSize: "0.7rem",
    fontWeight: 700,
    color: "#3b82f6",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },
  chunkText: {
    fontSize: "0.8rem",
    color: "#94a3b8",
    lineHeight: 1.5,
    margin: 0,
  },
  embeddingRow: {
    display: "flex",
    alignItems: "flex-end",
    gap: "0.75rem",
    marginBottom: "0.5rem",
  },
  embeddingBars: {
    display: "flex",
    alignItems: "flex-end",
    gap: "3px",
    flex: 1,
    height: "48px",
  },
  embeddingBar: {
    flex: 1,
    borderRadius: "2px 2px 0 0",
    minHeight: "4px",
    transition: "height 0.3s ease",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
  },
  label: {
    fontSize: "0.8rem",
    fontWeight: 600,
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  retrievedChunk: {
    padding: "1rem",
    background: "rgba(15, 23, 42, 0.5)",
    borderRadius: "0.5rem",
    border: "1px solid rgba(148, 163, 184, 0.08)",
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  retrievedHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  answerBox: {
    padding: "1.5rem",
    background: "rgba(16, 185, 129, 0.05)",
    border: "1px solid rgba(16, 185, 129, 0.15)",
    borderRadius: "0.75rem",
  },
};
