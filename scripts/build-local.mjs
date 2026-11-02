import { build } from "vite";
import {
  readdir,
  readFile,
  writeFile,
  mkdir,
  copyFile,
} from "node:fs/promises";
import { createHash } from "node:crypto";
import { serviceWorkerSource } from "./service-worker.mjs";
await build();
await mkdir("dist/inference", { recursive: true });
for (const file of [
  "ort-wasm-simd-threaded.jsep.mjs",
  "ort-wasm-simd-threaded.jsep.wasm",
]) {
  await copyFile(
    `node_modules/onnxruntime-web/dist/${file}`,
    `dist/inference/${file}`,
  );
}
await copyFile(
  "node_modules/onnxruntime-web/README.md",
  "dist/inference/README.txt",
);
async function list(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) files.push(...(await list(path)));
    else files.push(path);
  }
  return files;
}
const files = await list("dist");
const version = createHash("sha256");
for (const f of files) version.update(await readFile(f));
const cache = `kyp-app-${version.digest("hex").slice(0, 12)}`;
const assets = files
  .filter((f) => !f.startsWith("dist/inference/") && !f.endsWith(".wasm"))
  .map((f) => "/" + f.slice(5));
await writeFile(
  "dist/sw.js",
  serviceWorkerSource(cache, assets),
);
console.log("Offline app ready. No server or cloud storage required.");
