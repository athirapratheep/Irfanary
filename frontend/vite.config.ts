import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// IMPORTANT: "base" must match your GitHub repo name for GitHub Pages
// to serve assets from the right path, e.g. if your repo is
// github.com/you/irfanary, base should be "/irfanary/".
export default defineConfig({
  plugins: [react()],
  base: "/irfanary/",
});
