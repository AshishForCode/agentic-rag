"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

const features = [
  {
    icon: "🔍",
    title: "Step-by-Step Visualization",
    desc: "Watch each stage of the RAG pipeline execute in real time — chunking, embedding, retrieval, and generation, all made visible.",
  },
  {
    icon: "⚙️",
    title: "Tweak Parameters Live",
    desc: "Adjust chunk size, chunk overlap, and the number of retrieved results (k) to instantly see how your choices affect the final answer.",
  },
  {
    icon: "✨",
    title: "Powered by Gemini 2.5 Flash",
    desc: "Uses Google's latest Gemini 2.5 Flash model for both embedding (text-embedding-004) and answer generation — fast and free.",
  },
];

const techStack = [
  { name: "Next.js 15", emoji: "▲" },
  { name: "LangGraph", emoji: "🔗" },
  { name: "Gemini 2.5 Flash", emoji: "✨" },
  { name: "Pinecone", emoji: "🌲" },
  { name: "Prisma", emoji: "🔷" },
];

const pipelineSteps = [
  { icon: "📤", label: "Upload", color: "#3b82f6" },
  { icon: "✂️", label: "Chunk", color: "#8b5cf6" },
  { icon: "🔍", label: "Retrieve", color: "#06b6d4" },
  { icon: "✨", label: "Generate", color: "#10b981" },
];

export default function HomePage() {
  return (
    <div style={styles.page}>
      {/* Floating Orbs */}
      <div style={styles.orb1} />
      <div style={styles.orb2} />
      <div style={styles.orb3} />

      {/* HERO */}
      <section style={styles.hero}>
        <motion.div {...fadeUp}>
          <span className="badge badge-blue">🧠 Interactive RAG Playground</span>
        </motion.div>

        <motion.h1 {...fadeUp} transition={{ duration: 0.6, delay: 0.1 }} style={styles.heroTitle}>
          <span className="gradient-text">Understand RAG,</span>
          <br />Step by Step
        </motion.h1>

        <motion.p {...fadeUp} transition={{ duration: 0.6, delay: 0.2 }} style={styles.heroSubtitle}>
          An interactive, visual playground to learn how Retrieval-Augmented Generation works —
          from document chunking to AI-generated answers. Upload a document and explore the magic.
        </motion.p>

        <motion.div {...fadeUp} transition={{ duration: 0.6, delay: 0.3 }} style={styles.heroCtas}>
          <Link href="/learn" id="hero-start-btn" className="btn-primary" style={{ padding: "0.875rem 2rem", fontSize: "1rem" }}>
            Start Learning →
          </Link>
          <Link href="/register" className="btn-ghost" style={{ padding: "0.875rem 2rem", fontSize: "1rem" }}>
            Create Account
          </Link>
        </motion.div>

        {/* Pipeline Diagram */}
        <motion.div {...fadeUp} transition={{ duration: 0.6, delay: 0.4 }} style={styles.pipelineDiagram}>
          {pipelineSteps.map((step, i) => (
            <div key={step.label} style={styles.pipelineItem}>
              <div style={{ ...styles.pipelineNode, background: `${step.color}18`, border: `1px solid ${step.color}40`, boxShadow: `0 0 20px ${step.color}15` }}>
                <span style={{ fontSize: "1.5rem" }}>{step.icon}</span>
                <span style={{ fontSize: "0.75rem", color: step.color, fontWeight: 600 }}>{step.label}</span>
              </div>
              {i < pipelineSteps.length - 1 && <div style={styles.pipelineArrow}>→</div>}
            </div>
          ))}
        </motion.div>
      </section>

      {/* FEATURES */}
      <section style={styles.section}>
        <motion.div {...fadeUp} style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h2 style={{ margin: 0 }}><span className="gradient-text">Why LearnRAG?</span></h2>
          <p style={{ color: "#64748b", marginTop: "0.75rem" }}>Everything you need to understand modern AI retrieval systems</p>
        </motion.div>
        <div style={styles.featuresGrid}>
          {features.map((f, i) => (
            <motion.div key={f.title} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.1 }} className="glass-card" style={styles.featureCard}>
              <div style={styles.featureIcon}>{f.icon}</div>
              <h3 style={{ fontSize: "1.1rem", margin: 0 }}>{f.title}</h3>
              <p style={{ color: "#64748b", fontSize: "0.9rem", margin: 0, lineHeight: 1.6 }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={styles.section}>
        <motion.div {...fadeUp} style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h2 style={{ margin: 0 }}><span className="gradient-text-purple">How It Works</span></h2>
          <p style={{ color: "#64748b", marginTop: "0.75rem" }}>Four observable steps that demystify AI document question-answering</p>
        </motion.div>
        <div style={styles.howSteps}>
          {[
            { num: "01", icon: "📤", title: "Upload a Document", desc: "Drop in any PDF or text file. The system reads and prepares it for processing." },
            { num: "02", icon: "✂️", title: "Chunk & Embed", desc: "Your document is split into semantic chunks, each converted into a 768-dim vector by Gemini." },
            { num: "03", icon: "🔍", title: "Retrieve Context", desc: "Your question is embedded and compared against all chunks via cosine similarity in Pinecone." },
            { num: "04", icon: "✨", title: "Generate Answer", desc: "The top-k chunks are passed to Gemini 2.5 Flash which synthesizes a grounded, accurate answer." },
          ].map((s, i) => (
            <motion.div key={s.num} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.12 }} style={styles.howStep}>
              <div style={styles.howNum}>{s.num}</div>
              <div style={{ fontSize: "1.75rem" }}>{s.icon}</div>
              <h4 style={{ margin: 0, fontSize: "1rem" }}>{s.title}</h4>
              <p style={{ color: "#64748b", fontSize: "0.85rem", margin: 0, lineHeight: 1.5 }}>{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* TECH STACK */}
      <motion.section {...fadeUp} style={{ ...styles.section, textAlign: "center" }}>
        <p style={{ color: "#475569", fontSize: "0.8rem", textTransform: "uppercase" as const, letterSpacing: "0.1em", marginBottom: "1.5rem" }}>Built with</p>
        <div style={styles.techBadges}>
          {techStack.map((t) => (
            <span key={t.name} style={styles.techBadge}>{t.emoji} {t.name}</span>
          ))}
        </div>
      </motion.section>

      {/* CTA BANNER */}
      <motion.section {...fadeUp} className="glass-card" style={styles.ctaBanner}>
        <h2 style={{ margin: 0, fontSize: "1.75rem" }}>
          Ready to build your own <span className="gradient-text">RAG model?</span>
        </h2>
        <p style={{ color: "#94a3b8", margin: 0 }}>Create a free account and start exploring the pipeline in minutes.</p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" as const }}>
          <Link href="/register" id="cta-signup-btn" className="btn-primary" style={{ padding: "0.875rem 2rem" }}>Get Started Free →</Link>
          <Link href="/login" className="btn-ghost" style={{ padding: "0.875rem 2rem" }}>Sign In</Link>
        </div>
      </motion.section>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { maxWidth: "1200px", margin: "0 auto", padding: "0 1.5rem", position: "relative", overflow: "hidden" },
  orb1: { position: "fixed", top: "10%", left: "5%", width: "400px", height: "400px", borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.08), transparent 70%)", animation: "orb-1 12s ease-in-out infinite", pointerEvents: "none", zIndex: 0 },
  orb2: { position: "fixed", top: "40%", right: "5%", width: "500px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.07), transparent 70%)", animation: "orb-2 16s ease-in-out infinite", pointerEvents: "none", zIndex: 0 },
  orb3: { position: "fixed", bottom: "10%", left: "30%", width: "350px", height: "350px", borderRadius: "50%", background: "radial-gradient(circle, rgba(6,182,212,0.06), transparent 70%)", animation: "float 8s ease-in-out infinite", pointerEvents: "none", zIndex: 0 },
  hero: { display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", paddingTop: "5rem", paddingBottom: "4rem", gap: "1.5rem", position: "relative", zIndex: 1 },
  heroTitle: { fontSize: "clamp(2.5rem, 6vw, 4rem)", fontWeight: 900, lineHeight: 1.1, maxWidth: "700px", margin: 0 },
  heroSubtitle: { fontSize: "1.1rem", color: "#94a3b8", maxWidth: "560px", margin: 0, lineHeight: 1.7 },
  heroCtas: { display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center" },
  pipelineDiagram: { display: "flex", alignItems: "center", marginTop: "1rem", flexWrap: "wrap", justifyContent: "center" },
  pipelineItem: { display: "flex", alignItems: "center" },
  pipelineNode: { display: "flex", flexDirection: "column", alignItems: "center", gap: "0.35rem", padding: "1rem 1.5rem", borderRadius: "1rem", backdropFilter: "blur(8px)", minWidth: "90px" },
  pipelineArrow: { color: "#334155", fontSize: "1.25rem", padding: "0 0.5rem" },
  section: { paddingTop: "5rem", paddingBottom: "5rem", position: "relative", zIndex: 1 },
  featuresGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" },
  featureCard: { padding: "2rem", display: "flex", flexDirection: "column", gap: "1rem" },
  featureIcon: { fontSize: "2rem", width: "3.5rem", height: "3.5rem", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(59,130,246,0.1)", borderRadius: "0.75rem" },
  howSteps: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "2rem" },
  howStep: { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "0.75rem" },
  howNum: { fontSize: "0.7rem", fontWeight: 800, color: "#3b82f6", letterSpacing: "0.1em", textTransform: "uppercase" },
  techBadges: { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.75rem" },
  techBadge: { padding: "0.5rem 1.25rem", background: "rgba(148,163,184,0.06)", border: "1px solid rgba(148,163,184,0.12)", borderRadius: "9999px", fontSize: "0.875rem", color: "#94a3b8" },
  ctaBanner: { padding: "4rem 2rem", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "1.5rem", marginBottom: "5rem", position: "relative", overflow: "hidden" },
};
