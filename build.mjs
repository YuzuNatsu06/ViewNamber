import { build } from "esbuild";
import { mkdirSync, copyFileSync } from "node:fs";

const watch = process.argv.includes("--watch");
mkdirSync("dist", { recursive: true });
copyFileSync("manifest.json", "dist/manifest.json");
copyFileSync("src/popup/index.html", "dist/popup.html");
copyFileSync("src/options/index.html", "dist/options.html");
copyFileSync("src/content/marker.css", "dist/marker.css");

const common = {
  bundle: true,
  sourcemap: true,
  target: "chrome114",
  format: "iife"
};

const contexts = await Promise.all([
  build({ ...common, entryPoints: ["src/content/index.ts"], outfile: "dist/content.js", write: true, ...(watch ? { watch: true } : {}) }),
  build({ ...common, entryPoints: ["src/popup/index.ts"], outfile: "dist/popup.js", write: true, ...(watch ? { watch: true } : {}) }),
  build({ ...common, entryPoints: ["src/options/index.ts"], outfile: "dist/options.js", write: true, ...(watch ? { watch: true } : {}) })
]);

if (watch) {
  console.log("watching...");
}
