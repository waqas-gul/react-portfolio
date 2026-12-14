import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  // The CV buttons appear only when the PDF is part of the build (npm run cv makes it, without the
  // phone number).
  define: {
    __CV_PDF__: JSON.stringify(
      existsSync(fileURLToPath(new URL("./public/waqas-gul-cv.pdf", import.meta.url))),
    ),
  },
  resolve: {
    alias: { "~": fileURLToPath(new URL("./app", import.meta.url)) },
  },
  build: {
    target: "es2022",
  },
});
