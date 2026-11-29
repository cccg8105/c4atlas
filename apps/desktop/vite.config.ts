import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  base: "./",
  root: path.resolve(__dirname, "src/renderer"),
  build: {
    outDir: path.resolve(__dirname, "dist-renderer"),
    emptyOutDir: true
  },
  resolve: {
    alias: {
      "@c4atlas/core": path.resolve(__dirname, "../../packages/core/src/index.ts"),
      "@c4atlas/index": path.resolve(__dirname, "../../packages/index/src/index.ts")
    }
  }
});
