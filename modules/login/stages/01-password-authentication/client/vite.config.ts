import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      "/api": {
        target: `http://localhost:${process.env.LOGIN_SERVER_PORT ?? "7890"}`,
        changeOrigin: true,
      },
    },
  },
});
