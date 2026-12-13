import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [react(), tailwindcss()],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },

  server: {
    host: "0.0.0.0",
    port: 5173,
    open: true,
  },

  preview: {
    port: 4173,
  },

  build: {
    outDir: "dist",
    sourcemap: false,
    chunkSizeWarningLimit: 500,
    // Route-only chunks (forms/markdown) should not be preloaded on
    // pages that never use them; they load on demand instead.
    modulePreload: {
      resolveDependencies(filename, deps) {
        const list = Array.isArray(deps) ? deps : [...deps];
        return list.filter(
          (dep) => !dep.includes("forms-") && !dep.includes("markdown-")
        );
      },
    },
    rollupOptions: {
      output: {
        // Only pin the framework vendor chunk. Everything else splits
        // naturally so route-only code (forms, markdown) is downloaded
        // only on pages that actually use it.
        manualChunks(id) {
          if (id.includes("node_modules/react-dom") || id.includes("node_modules/react-router")) {
            return "vendor";
          }
        },
      },
    },
  },
});
