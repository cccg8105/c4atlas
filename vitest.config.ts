import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@c4atlas/core": path.resolve(__dirname, "packages/core/src/index.ts"),
      "@c4atlas/index": path.resolve(__dirname, "packages/index/src/index.ts"),
      "@c4atlas/export": path.resolve(__dirname, "packages/export/src/index.ts"),
      "@c4atlas/mcp": path.resolve(__dirname, "packages/mcp/src/index.ts")
    }
  },
  test: {
    include: ["tests/**/*.spec.ts", "tests/**/*.spec.tsx"],
    environment: "node"
  }
});
