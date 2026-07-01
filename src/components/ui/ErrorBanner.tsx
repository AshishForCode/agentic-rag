"use client";

import { motion, AnimatePresence } from "framer-motion";

interface ErrorBannerProps {
  message: string;
  onDismiss: () => void;
}

export default function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.25 }}
        style={styles.banner}
        role="alert"
      >
        <div style={styles.iconWrapper}>⚠️</div>
        <p style={styles.message}>{message}</p>
        <button
          onClick={onDismiss}
          style={styles.closeBtn}
          aria-label="Dismiss error"
        >
          ✕
        </button>
      </motion.div>
    </AnimatePresence>
  );
}

const styles: Record<string, React.CSSProperties> = {
  banner: {
    display: "flex",
    alignItems: "flex-start",
    gap: "0.75rem",
    padding: "1rem 1.25rem",
    background: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.3)",
    borderRadius: "0.75rem",
    backdropFilter: "blur(8px)",
    marginBottom: "1rem",
  },
  iconWrapper: {
    fontSize: "1rem",
    flexShrink: 0,
    marginTop: "1px",
  },
  message: {
    flex: 1,
    fontSize: "0.875rem",
    color: "#fca5a5",
    lineHeight: 1.5,
    margin: 0,
  },
  closeBtn: {
    background: "none",
    border: "none",
    color: "#f87171",
    cursor: "pointer",
    fontSize: "0.875rem",
    padding: "0.1rem 0.3rem",
    flexShrink: 0,
    opacity: 0.7,
    transition: "opacity 150ms ease",
    lineHeight: 1,
  },
};
