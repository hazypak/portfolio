import path from "node:path";
import { defineConfig } from "vitest/config";

// Separate from vite.config.ts, whose root is client/ — tests cover the API layer
// and the built page.
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "client/src") },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
