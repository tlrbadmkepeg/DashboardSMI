import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// GitHub Pages menyajikan situs proyek di subpath https://tlrbadmkepeg.github.io/DashboardSMI/.
// `base` wajib sama dengan nama repository agar JS, CSS, gambar, dan PDF tidak dicari di root domain.
// Dapat ditimpa dengan VITE_BASE (mis. "/" untuk domain sendiri atau "./" untuk berkas lokal).
const base = process.env.VITE_BASE || "/DashboardSMI/";

export default defineConfig({
  base,
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  build: {
    outDir: "dist",
    assetsDir: "assets",
    sourcemap: false,
    chunkSizeWarningLimit: 1600,
  },
});
