export const SPEECH_MODEL = "onnx-community/whisper-tiny";
export const SPEECH_REVISION = "ff4177021cc41f7db950912b73ea4fdf7d01d8e7";
export const SPEECH_CACHE = "kyp-speech-model-v1";
export const SPEECH_RUNTIME_CACHE = "kyp-speech-runtime-v1";
export const SPEECH_MARKER = "/__kyp-speech-model-ready";
export const SPEECH_LANGUAGES = [
  ["auto", "Detect language"],
  ["english", "English"],
  ["hindi", "Hindi"],
  ["gujarati", "Gujarati"],
  ["tamil", "Tamil"],
  ["telugu", "Telugu"],
  ["malayalam", "Malayalam"],
  ["bengali", "Bengali"],
  ["marathi", "Marathi"],
  ["kannada", "Kannada"],
  ["urdu", "Urdu"],
  ["spanish", "Spanish"],
  ["french", "French"],
  ["german", "German"],
] as const;
export interface SpeechSegment {
  text: string;
  timestamp: [number, number | null];
}
export type SpeechRequest =
  | { type: "download" }
  | { type: "transcribe"; audio: Float32Array; language: string };
export type SpeechResponse =
  | { type: "progress"; message: string; progress?: number }
  | { type: "ready" }
  | { type: "result"; text: string; segments: SpeechSegment[] }
  | { type: "error"; message: string };
