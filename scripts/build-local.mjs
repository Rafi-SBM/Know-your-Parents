import { build } from "vite";
import {
  readdir,
  readFile,
  writeFile,
  mkdir,
  copyFile,
} from "node:fs/promises";
import { createHash } from "node:crypto";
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
  `const CACHE=${JSON.stringify(cache)};const ASSETS=${JSON.stringify(assets)};
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('kyp-app-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('/index.html')));return;}e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));});\n`,
);
console.log("Offline app ready. No server or cloud storage required.");
