import {
  env,
  pipeline,
  type AutomaticSpeechRecognitionPipeline,
} from "@huggingface/transformers";
import {
  SPEECH_MODEL,
  SPEECH_REVISION,
  SPEECH_CACHE,
  SPEECH_RUNTIME_CACHE,
  SPEECH_MARKER,
  type SpeechRequest,
  type SpeechResponse,
} from "../lib/speech-config";
let transcriber: AutomaticSpeechRecognitionPipeline | null = null;
let working = false;
const send = (message: SpeechResponse) => self.postMessage(message);
async function runtimeAsset(
  name: "ort-wasm-simd-threaded.jsep.wasm" | "ort-wasm-simd-threaded.jsep.mjs",
  download: boolean,
) {
  const cache = await caches.open(SPEECH_RUNTIME_CACHE);
  const url = new URL(`/inference/${name}`, self.location.origin).href;
  let response = await cache.match(url);
  if (!response) {
    if (!download)
      throw new Error(
        "The offline speech engine is missing. Download the model again while online.",
      );
    // Only these two fixed, same-origin engine files can use this GET-only path.
    response = await fetch(url, { method: "GET", credentials: "omit" });
    if (!response.ok)
      throw new Error(
        "Could not download the speech engine. Check your connection and try again.",
      );
    await cache.put(url, response.clone());
  }
  return response;
}
async function load(download: boolean) {
  if (transcriber) return transcriber;
  if (typeof caches === "undefined")
    throw new Error("Offline model storage is unavailable in this browser.");
  send({
    type: "progress",
    message: download
      ? "Downloading the local speech engine…"
      : "Opening the saved speech model…",
  });
  const modelCache = await caches.open(SPEECH_CACHE);
  env.useBrowserCache = false;
  env.useFSCache = false;
  env.useFS = false;
  env.useCustomCache = true;
  env.customCache = modelCache;
  env.allowLocalModels = !download;
  env.allowRemoteModels = download;
  env.localModelPath = "/speech-models/";
  const [wasm, module] = await Promise.all([
    runtimeAsset("ort-wasm-simd-threaded.jsep.wasm", download),
    runtimeAsset("ort-wasm-simd-threaded.jsep.mjs", download),
  ]);
  // The cached module runs from a blob URL. Preserve its original base URL so
  // the runtime's internal new URL('.', import.meta.url) remains valid offline.
  const moduleBase = new URL(
    "/inference/ort-wasm-simd-threaded.jsep.mjs",
    self.location.origin,
  ).href;
  const moduleSource = (await module.text()).replaceAll(
    "import.meta.url",
    JSON.stringify(moduleBase),
  );
  const moduleUrl = URL.createObjectURL(
    new Blob([moduleSource], { type: "text/javascript" }),
  );
  env.backends.onnx.wasm!.numThreads = 1;
  env.backends.onnx.wasm!.proxy = false;
  env.backends.onnx.wasm!.wasmPaths = { mjs: moduleUrl };
  env.backends.onnx.wasm!.wasmBinary = new Uint8Array(await wasm.arrayBuffer());
  try {
    transcriber = await pipeline<"automatic-speech-recognition">(
      "automatic-speech-recognition",
      SPEECH_MODEL,
      {
        device: "wasm",
        dtype: "q8",
        revision: SPEECH_REVISION,
        local_files_only: !download,
        progress_callback: (info) => {
          if (info.status === "progress")
            send({
              type: "progress",
              message: `Downloading ${info.file}…`,
              progress: info.progress,
            });
          else if (info.status === "done")
            send({ type: "progress", message: `Saved ${info.file}` });
        },
      },
    );
  } finally {
    URL.revokeObjectURL(moduleUrl);
  }
  env.allowRemoteModels = false;
  await modelCache.put(
    new URL(SPEECH_MARKER, self.location.origin).href,
    new Response(
      JSON.stringify({ model: SPEECH_MODEL, revision: SPEECH_REVISION }),
    ),
  );
  return transcriber;
}
self.onmessage = async (event: MessageEvent<SpeechRequest>) => {
  if (working) return;
  working = true;
  try {
    if (event.data.type === "download") {
      await load(true);
      send({ type: "ready" });
    } else {
      const engine = await load(false);
      send({
        type: "progress",
        message:
          "Transcribing on this device. Longer recordings can take a few minutes…",
      });
      const output = await engine(event.data.audio, {
        chunk_length_s: 30,
        stride_length_s: 5,
        return_timestamps: true,
        task: "transcribe",
        ...(event.data.language === "auto"
          ? {}
          : { language: event.data.language }),
      });
      const result = Array.isArray(output) ? output[0] : output;
      send({
        type: "result",
        text: result.text.trim(),
        segments: (result.chunks || []).map((c) => ({
          text: c.text,
          timestamp: c.timestamp,
        })),
      });
    }
  } catch (e) {
    send({
      type: "error",
      message:
        e instanceof Error
          ? e.message
          : "Speech processing failed. Try a shorter recording or another browser.",
    });
  } finally {
    working = false;
  }
};

self.addEventListener("unhandledrejection", (event: PromiseRejectionEvent) => {
  send({
    type: "error",
    message:
      event.reason instanceof Error
        ? event.reason.message
        : "The local speech runtime failed to initialize. Please try again.",
  });
  working = false;
});
