"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        {/* Logo */}
        <Link href="/" style={styles.logo}>
          <span style={styles.logoEmoji}>🧠</span>
          <span style={styles.logoText}>LearnRAG</span>
        </Link>

        {/* Nav Links */}
        <div style={styles.navLinks}>
          <Link href="/" style={styles.navLink}>Home</Link>
          <Link href="/learn" style={styles.navLink}>Learn</Link>
          <Link href="/dashboard" style={styles.navLink}>Dashboard</Link>
        </div>

        {/* Auth Section */}
        <div style={styles.authSection}>
          {session ? (
            <>
              <div style={styles.userInfo}>
                <div style={styles.avatar}>
                  {session.user?.name?.[0]?.toUpperCase() || session.user?.email?.[0]?.toUpperCase() || "U"}
                </div>
                <span style={styles.userName}>
                  {session.user?.name || session.user?.email}
                </span>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="btn-ghost"
                style={{ padding: "0.4rem 1rem", fontSize: "0.8rem" }}
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost" style={{ padding: "0.5rem 1.25rem", fontSize: "0.875rem" }}>
                Sign In
              </Link>
              <Link href="/register" className="btn-primary" style={{ padding: "0.5rem 1.25rem", fontSize: "0.875rem" }}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles: Record<string, React.CSSProperties> = {
  nav: {
    position: "sticky",
    top: 0,
    zIndex: 50,
    background: "rgba(10, 15, 30, 0.85)",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
    borderBottom: "1px solid rgba(59, 130, 246, 0.15)",
    padding: "0 1.5rem",
  },
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    height: "64px",
    gap: "2rem",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    textDecoration: "none",
    flexShrink: 0,
  },
  logoEmoji: {
    fontSize: "1.5rem",
    lineHeight: 1,
  },
  logoText: {
    fontSize: "1.25rem",
    fontWeight: 800,
    background: "linear-gradient(135deg, #3b82f6, #06b6d4)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  },
  navLinks: {
    display: "flex",
    alignItems: "center",
    gap: "2rem",
    flex: 1,
  },
  navLink: {
    fontSize: "0.9rem",
    fontWeight: 500,
    color: "#94a3b8",
    textDecoration: "none",
    transition: "color 150ms ease",
  },
  authSection: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    flexShrink: 0,
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  avatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #3b82f6, #06b6d4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.8rem",
    fontWeight: 700,
    color: "white",
    flexShrink: 0,
  },
  userName: {
    fontSize: "0.875rem",
    color: "#f1f5f9",
    fontWeight: 500,
    maxWidth: "120px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
};
