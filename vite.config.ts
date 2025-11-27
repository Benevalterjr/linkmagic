import { defineConfig } from "vite";
import dyadComponentTagger from "@dyad-sh/react-vite-component-tagger";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import vercel from "vite-plugin-vercel";

export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
    // Allow connections from ngrok
    allowedHosts: [
        '.ngrok.io',
        '.ngrok-free.app'
    ],
  },
  plugins: [dyadComponentTagger(), react(), vercel()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));