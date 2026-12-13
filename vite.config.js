import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import basicSsl from "@vitejs/plugin-basic-ssl";

export default defineConfig(({ command }) => {
  const useHttps = command === "serve" && process.env.VITE_HTTPS === "true";

  return {
    plugins: [
      react(),
      tailwindcss(),
      ...(useHttps ? [basicSsl()] : []),
    ],
    server: {
      ...(useHttps ? { https: true } : {}),
      host: "0.0.0.0",
    },
    base: process.env.VITE_BASE_PATH || "/",
  };
});
