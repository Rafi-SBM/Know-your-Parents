import { test } from "node:test";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
// @ts-expect-error Plain JavaScript build helper.
import { serviceWorkerSource } from "../scripts/service-worker.mjs";

test("offline boot serves cached HTML and crossorigin assets despite Vary Origin", async () => {
  const handlers: Record<string, (event: any) => void> = {};
  const origin = "https://family.example";
  const cached = new Map([
    ["/index.html", "<main>Archive</main>"],
    ["/assets/app.js", "startArchive()"],
    ["/fonts/local.woff2", "font-bytes"],
  ]);
  const network: string[] = [];
  runInNewContext(serviceWorkerSource("kyp-app-test", [...cached.keys()]), {
    URL,
    self: { location: { origin }, addEventListener: (name: string, handler: any) => { handlers[name] = handler; } },
    caches: { open: async () => ({ match: async (request: any, options: any) => {
      const path = typeof request === "string" ? request : new URL(request.url).pathname;
      // A host's Vary: Origin prevents the default Cache API match for
      // a CORS request when the precache request omitted the Origin header.
      return options?.ignoreVary ? cached.get(path) : undefined;
    } }) },
    fetch: async (request: any) => { network.push(request.url); throw new Error("Offline"); },
  });
  async function request(path: string, mode: string) {
    let response: Promise<unknown> | undefined;
    handlers.fetch({ request: { url: origin + path, mode, method: "GET" }, respondWith: (value: Promise<unknown>) => { response = value; } });
    return response;
  }
  assert.equal(await request("/", "navigate"), "<main>Archive</main>");
  assert.equal(await request("/assets/app.js", "cors"), "startArchive()");
  assert.equal(await request("/fonts/local.woff2", "cors"), "font-bytes");
  assert.deepEqual(network, [origin + "/"]);
  assert.equal(await request("/inference/model.wasm", "cors"), undefined);
});
