export function mixToMono(channels: Float32Array[]) {
  if (!channels.length) return new Float32Array();
  const length = channels[0].length;
  if (channels.some((c) => c.length !== length))
    throw new Error("Audio channel lengths do not match.");
  const result = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    let total = 0;
    for (const channel of channels) total += channel[i];
    result[i] = Math.max(-1, Math.min(1, total / channels.length));
  }
  return result;
}
export async function decodeForSpeech(blob: Blob) {
  const context = new AudioContext();
  try {
    const decoded = await context.decodeAudioData(await blob.arrayBuffer());
    if (decoded.duration > 1800)
      throw new Error(
        "Choose a recording of 30 minutes or less for on-device transcription.",
      );
    if (decoded.duration < 0.1)
      throw new Error("The recording is too short to transcribe.");
    const offline = new OfflineAudioContext(
      1,
      Math.ceil(decoded.duration * 16000),
      16000,
    );
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start();
    const rendered = await offline.startRendering();
    return new Float32Array(rendered.getChannelData(0));
  } finally {
    await context.close();
  }
}
export function speechTime(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}
