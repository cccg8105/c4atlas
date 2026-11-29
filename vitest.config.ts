import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@c4atlas/core": path.resolve(__dirname, "packages/core/src/index.ts")
    }
  },
  test: {
    include: ["tests/**/*.spec.ts"],
    environment: "node"
  }
});
