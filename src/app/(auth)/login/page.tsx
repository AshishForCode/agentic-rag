"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password. Please try again.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass-card" style={styles.card}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.iconWrapper}>🧠</div>
        <h1 style={styles.title} className="gradient-text">Welcome Back</h1>
        <p style={styles.subtitle}>Sign in to continue your RAG journey</p>
      </div>

      {/* Error */}
      {error && (
        <div style={styles.errorBox} role="alert">
          <span>⚠️</span> {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.field}>
          <label htmlFor="login-email" style={styles.label}>Email</label>
          <input
            id="login-email"
            type="email"
            className="input-field"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </div>

        <div style={styles.field}>
          <label htmlFor="login-password" style={styles.label}>Password</label>
          <input
            id="login-password"
            type="password"
            className="input-field"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>

        <button
          id="login-submit"
          type="submit"
          className="btn-primary"
          disabled={loading}
          style={{ width: "100%", marginTop: "0.5rem", justifyContent: "center" }}
        >
          {loading ? (
            <>
              <LoadingSpinner size="sm" color="white" />
              Signing in…
            </>
          ) : (
            "Sign In →"
          )}
        </button>
      </form>

      <p style={styles.footer}>
        Don&apos;t have an account?{" "}
        <Link href="/register" style={styles.link}>
          Create one free
        </Link>
      </p>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    width: "100%",
    maxWidth: "420px",
    padding: "2.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.5rem",
    textAlign: "center",
  },
  iconWrapper: {
    fontSize: "2.5rem",
    marginBottom: "0.25rem",
  },
  title: {
    fontSize: "1.875rem",
    fontWeight: 800,
    margin: 0,
  },
  subtitle: {
    fontSize: "0.875rem",
    color: "#94a3b8",
    margin: 0,
  },
  errorBox: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    padding: "0.875rem 1rem",
    background: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.25)",
    borderRadius: "0.5rem",
    fontSize: "0.875rem",
    color: "#fca5a5",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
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
  footer: {
    textAlign: "center",
    fontSize: "0.875rem",
    color: "#64748b",
    margin: 0,
  },
  link: {
    color: "#3b82f6",
    fontWeight: 600,
  },
};
