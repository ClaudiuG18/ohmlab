import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import tailwind from "@tailwindcss/vite";
export default defineConfig({ plugins: [tailwind(), viteSingleFile()] });
