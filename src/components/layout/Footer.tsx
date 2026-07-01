import Link from "next/link";

export default function Footer() {
  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        {/* About Column */}
        <div style={styles.column}>
          <div style={styles.logoRow}>
            <span style={styles.logoEmoji}>🧠</span>
            <span style={styles.logoText}>LearnRAG</span>
          </div>
          <p style={styles.description}>
            An interactive, visual playground to learn how Retrieval-Augmented
            Generation works — from document chunking to AI-generated answers.
          </p>
        </div>

        {/* Resources Column */}
        <div style={styles.column}>
          <h4 style={styles.columnHeading}>Resources</h4>
          <div style={styles.linkList}>
            <Link href="/learn" style={styles.footerLink}>Interactive Demo</Link>
            <Link href="/dashboard" style={styles.footerLink}>Dashboard</Link>
            <a
              href="https://python.langchain.com/docs/concepts/rag/"
              target="_blank"
              rel="noopener noreferrer"
              style={styles.footerLink}
            >
              RAG Concepts
            </a>
            <a
              href="https://python.langchain.com/docs/concepts/langgraph/"
              target="_blank"
              rel="noopener noreferrer"
              style={styles.footerLink}
            >
              LangGraph Docs
            </a>
          </div>
        </div>

        {/* Tech Stack Column */}
        <div style={styles.column}>
          <h4 style={styles.columnHeading}>Tech Stack</h4>
          <div style={styles.techList}>
            {techStack.map((tech) => (
              <a
                key={tech.name}
                href={tech.url}
                target="_blank"
                rel="noopener noreferrer"
                style={styles.techBadge}
              >
                {tech.emoji} {tech.name}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div style={styles.bottomBar}>
        <p style={styles.copyright}>
          © {new Date().getFullYear()} LearnRAG · Built for learning
        </p>
      </div>
    </footer>
  );
}

const techStack = [
  { name: "Next.js", emoji: "▲", url: "https://nextjs.org" },
  { name: "LangGraph", emoji: "🔗", url: "https://langchain-ai.github.io/langgraph/" },
  { name: "Gemini", emoji: "✨", url: "https://aistudio.google.com" },
  { name: "Pinecone", emoji: "🌲", url: "https://pinecone.io" },
  { name: "Prisma", emoji: "🔷", url: "https://prisma.io" },
];

const styles: Record<string, React.CSSProperties> = {
  footer: {
    borderTop: "1px solid rgba(148, 163, 184, 0.1)",
    background: "#0a0f1e",
    marginTop: "auto",
  },
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "3rem 1.5rem",
    display: "grid",
    gridTemplateColumns: "2fr 1fr 1fr",
    gap: "3rem",
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  logoRow: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  logoEmoji: {
    fontSize: "1.25rem",
  },
  logoText: {
    fontSize: "1.1rem",
    fontWeight: 800,
    background: "linear-gradient(135deg, #3b82f6, #06b6d4)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  },
  description: {
    fontSize: "0.875rem",
    color: "#64748b",
    lineHeight: 1.6,
  },
  columnHeading: {
    fontSize: "0.8rem",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    color: "#64748b",
  },
  linkList: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  footerLink: {
    fontSize: "0.875rem",
    color: "#94a3b8",
    textDecoration: "none",
    transition: "color 150ms ease",
  },
  techList: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  techBadge: {
    fontSize: "0.875rem",
    color: "#94a3b8",
    textDecoration: "none",
    display: "flex",
    alignItems: "center",
    gap: "0.375rem",
    transition: "color 150ms ease",
  },
  bottomBar: {
    borderTop: "1px solid rgba(148, 163, 184, 0.08)",
    padding: "1.25rem 1.5rem",
    textAlign: "center",
  },
  copyright: {
    fontSize: "0.8rem",
    color: "#475569",
  },
};
