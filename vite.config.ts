import { defineConfig } from "vite";
import dyadComponentTagger from "@dyad-sh/react-vite-component-tagger";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
    // Allow connections from ngrok
    allowedHosts: [
        '.ngrok.io',
        '.ngrok-free.app'
    ],
    proxy: {
      '/l': {
        target: 'https://jreslarzsdvdpcxcruao.supabase.co/functions/v1',
        changeOrigin: true,
        rewrite: (path) => {
          const linkId = path.replace('/l/', '');
          return `/link-resolver?linkId=${linkId}`;
        },
      },
    }
  },
  plugins: [dyadComponentTagger(), react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));