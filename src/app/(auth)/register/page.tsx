"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed. Please try again.");
        return;
      }

      // Auto sign-in after successful registration
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        router.push("/login");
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
        <div style={styles.iconWrapper}>🚀</div>
        <h1 style={styles.title} className="gradient-text">Get Started</h1>
        <p style={styles.subtitle}>Create your free LearnRAG account</p>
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
          <label htmlFor="register-name" style={styles.label}>Name</label>
          <input
            id="register-name"
            type="text"
            className="input-field"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </div>

        <div style={styles.field}>
          <label htmlFor="register-email" style={styles.label}>Email</label>
          <input
            id="register-email"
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
          <label htmlFor="register-password" style={styles.label}>Password</label>
          <input
            id="register-password"
            type="password"
            className="input-field"
            placeholder="Min. 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
        </div>

        <div style={styles.field}>
          <label htmlFor="register-confirm" style={styles.label}>Confirm Password</label>
          <input
            id="register-confirm"
            type="password"
            className="input-field"
            placeholder="Repeat password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
        </div>

        <button
          id="register-submit"
          type="submit"
          className="btn-primary"
          disabled={loading}
          style={{ width: "100%", marginTop: "0.5rem", justifyContent: "center" }}
        >
          {loading ? (
            <>
              <LoadingSpinner size="sm" color="white" />
              Creating account…
            </>
          ) : (
            "Create Account →"
          )}
        </button>
      </form>

      <p style={styles.footer}>
        Already have an account?{" "}
        <Link href="/login" style={styles.link}>
          Sign in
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
