import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  base: "./",
  plugins: [react()],
  resolve: {
    alias: {
      "@hks/ui/styles.css": fileURLToPath(
        new URL("../../packages/ui/src/styles.css", import.meta.url),
      ),
      "@hks/ui/mock": fileURLToPath(
        new URL("../../packages/ui/src/mock.ts", import.meta.url),
      ),
      "@hks/ui": fileURLToPath(
        new URL("../../packages/ui/src/index.ts", import.meta.url),
      ),
      "@hks/contract/errors.json": fileURLToPath(
        new URL("../../packages/contract/errors.json", import.meta.url),
      ),
      "@hks/contract/copy.json": fileURLToPath(
        new URL("../../packages/contract/copy.json", import.meta.url),
      ),
    },
  },
  server: {
    port: 5173,
  },
});
