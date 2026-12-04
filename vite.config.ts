import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// Each page's own HTML file (its title, description and words) is written after
// the build by scripts/prerender.mjs; see package.json "build".
// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    // Only this computer can open the preview. Phone testing opts in separately.
    host: "127.0.0.1",
    port: 8080,
    strictPort: true,
    hmr: {
      overlay: false,
    },
  },
  // Tailwind 4 runs through its Vite plugin, so PostCSS needs nothing. An inline
  // config also stops Vite searching parent folders and finding the main
  // checkout's old Tailwind 3 postcss.config.js.
  css: {
    postcss: { plugins: [] },
  },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
}));
