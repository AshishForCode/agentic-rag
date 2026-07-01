import path from "path";
import { defineConfig } from "prisma/config";

// Simple Prisma 7 config for SQLite via libsql
// The adapter is configured in src/lib/prisma.ts for runtime usage
export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  datasource: {
    url: "file:./dev.db",
  },
});
