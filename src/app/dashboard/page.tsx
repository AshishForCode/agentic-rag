import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";

type StepName = "chunking" | "embedding" | "retrieval" | "generation";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = session.user.id;

  // Fetch all progress records
  const allProgress = await prisma.learningProgress.findMany({
    where: { userId },
    orderBy: { completedAt: "desc" },
  });

  // Recent activity (last 10)
  const recentActivity = allProgress.slice(0, 10);

  // Counts per step
  const counts: Record<StepName, number> = {
    chunking: 0,
    embedding: 0,
    retrieval: 0,
    generation: 0,
  };
  for (const p of allProgress) {
    if (p.stepName in counts) {
      counts[p.stepName as StepName]++;
    }
  }

  const statCards = [
    { label: "Documents Chunked", count: counts.chunking, icon: "✂️", color: "#3b82f6" },
    { label: "Embeddings Generated", count: counts.embedding, icon: "🔮", color: "#8b5cf6" },
    { label: "Retrievals Performed", count: counts.retrieval, icon: "🔍", color: "#06b6d4" },
    { label: "Answers Generated", count: counts.generation, icon: "✨", color: "#10b981" },
  ];

  const stepColors: Record<StepName, string> = {
    chunking: "#3b82f6",
    embedding: "#8b5cf6",
    retrieval: "#06b6d4",
    generation: "#10b981",
  };

  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  }

  return (
    <div className="gradient-bg" style={{ minHeight: "100vh" }}>
      <div style={styles.page}>

        {/* Welcome Banner */}
        <div style={styles.welcomeBanner}>
          <div>
            <p style={styles.welcomeLabel}>Welcome back</p>
            <h1 style={{ margin: 0 }}>
              <span className="gradient-text" style={{ fontSize: "2.25rem", fontWeight: 800 }}>
                {session.user.name || session.user.email} 👋
              </span>
            </h1>
            <p style={{ color: "#64748b", margin: "0.5rem 0 0", fontSize: "0.9rem" }}>
              Here&apos;s a summary of your RAG learning progress
            </p>
          </div>
          <Link href="/learn" id="jump-back-in-btn" className="btn-primary">
            Jump Back In →
          </Link>
        </div>

        {/* Progress Overview */}
        <div>
          <h2 style={styles.sectionTitle}>Progress Overview</h2>
          <div style={styles.statsGrid}>
            {statCards.map((card) => (
              <div key={card.label} className="glass-card" style={styles.statCard}>
                <div style={{ ...styles.statIcon, background: `${card.color}18`, border: `1px solid ${card.color}30` }}>
                  {card.icon}
                </div>
                <div style={{ ...styles.statNumber, color: card.color }}>
                  {card.count}
                </div>
                <div style={styles.statLabel}>{card.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h2 style={styles.sectionTitle}>Recent Activity</h2>
          {recentActivity.length === 0 ? (
            <div className="glass-card" style={styles.emptyState}>
              <span style={{ fontSize: "2.5rem" }}>🚀</span>
              <p style={{ color: "#94a3b8", margin: 0 }}>No activity yet.</p>
              <Link href="/learn" className="btn-primary">
                Start Your First Session →
              </Link>
            </div>
          ) : (
            <div className="glass-card" style={{ padding: "0", overflow: "hidden" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Stage</th>
                    <th>Completed At</th>
                    <th>Details</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivity.map((item) => {
                    let meta: Record<string, unknown> = {};
                    try { meta = JSON.parse(item.metadata || "{}"); } catch {}
                    const stepColor = stepColors[item.stepName as StepName] || "#94a3b8";
                    return (
                      <tr key={item.id}>
                        <td>
                          <span
                            style={{
                              padding: "0.2rem 0.6rem",
                              borderRadius: "9999px",
                              fontSize: "0.75rem",
                              fontWeight: 600,
                              background: `${stepColor}18`,
                              color: stepColor,
                              border: `1px solid ${stepColor}30`,
                            }}
                          >
                            {item.stepName}
                          </span>
                        </td>
                        <td style={{ fontSize: "0.8rem" }}>{formatDate(item.completedAt)}</td>
                        <td style={{ fontSize: "0.8rem", color: "#64748b" }}>
                          {item.stepName === "chunking" && meta.chunkCount
                            ? `${meta.chunkCount} chunks — ${meta.fileName}`
                            : item.stepName === "embedding" && meta.embeddingCount
                            ? `${meta.embeddingCount} vectors`
                            : item.stepName === "retrieval" && meta.resultCount !== undefined
                            ? `k=${meta.kValue}, got ${meta.resultCount} results`
                            : item.stepName === "generation" && meta.answerLength
                            ? `${meta.answerLength} char answer`
                            : "—"}
                        </td>
                        <td>
                          <span style={{ color: "#10b981", fontSize: "0.8rem", fontWeight: 500 }}>
                            ✓ Complete
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div style={styles.quickLinks}>
          <div className="glass-card" style={styles.quickCard}>
            <span style={{ fontSize: "1.5rem" }}>📖</span>
            <div>
              <h4 style={{ margin: 0, fontSize: "0.95rem" }}>RAG Concepts</h4>
              <p style={{ color: "#64748b", fontSize: "0.8rem", margin: "0.25rem 0 0" }}>
                Deep-dive into embeddings and retrieval
              </p>
            </div>
            <a
              href="https://python.langchain.com/docs/concepts/rag/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
              style={{ padding: "0.4rem 0.875rem", fontSize: "0.8rem", marginLeft: "auto" }}
            >
              Read →
            </a>
          </div>
          <div className="glass-card" style={styles.quickCard}>
            <span style={{ fontSize: "1.5rem" }}>🧪</span>
            <div>
              <h4 style={{ margin: 0, fontSize: "0.95rem" }}>Try the Pipeline</h4>
              <p style={{ color: "#64748b", fontSize: "0.8rem", margin: "0.25rem 0 0" }}>
                Upload a new document and experiment
              </p>
            </div>
            <Link href="/learn" className="btn-primary" style={{ padding: "0.4rem 0.875rem", fontSize: "0.8rem", marginLeft: "auto" }}>
              Go →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { maxWidth: "1000px", margin: "0 auto", padding: "3rem 1.5rem", display: "flex", flexDirection: "column", gap: "3rem" },
  welcomeBanner: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1.5rem" },
  welcomeLabel: { fontSize: "0.8rem", fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 0.25rem" },
  sectionTitle: { fontSize: "1rem", fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "1rem" },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem" },
  statCard: { padding: "1.5rem", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "0.75rem" },
  statIcon: { fontSize: "1.25rem", width: "2.5rem", height: "2.5rem", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "0.5rem" },
  statNumber: { fontSize: "2.5rem", fontWeight: 900, lineHeight: 1 },
  statLabel: { fontSize: "0.8rem", color: "#64748b", fontWeight: 500 },
  emptyState: { padding: "3rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem", textAlign: "center" },
  quickLinks: { display: "flex", flexDirection: "column", gap: "0.75rem" },
  quickCard: { padding: "1rem 1.5rem", display: "flex", alignItems: "center", gap: "1rem" },
};
