import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import basicSsl from "@vitejs/plugin-basic-ssl";

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    tailwindcss(),
    ...(command === "serve" ? [basicSsl()] : []),
  ],
  server: {
    https: true,
    host: "0.0.0.0",
  },
  base: process.env.VITE_BASE_PATH || "/",
}));
