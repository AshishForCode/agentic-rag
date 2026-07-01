import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "LearnRAG — Interactive RAG Playground",
  description:
    "Learn how Retrieval-Augmented Generation works through an interactive, visual, step-by-step playground powered by Gemini 2.5 Flash and Pinecone.",
  keywords: ["RAG", "Retrieval Augmented Generation", "LangGraph", "Gemini", "Pinecone", "AI", "machine learning"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <Providers>
          <Navbar />
          <main style={{ flex: 1 }}>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
