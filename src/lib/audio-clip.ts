import { mixToMono } from "./audio";
export function clipSamples(
  channels: Float32Array[],
  sampleRate: number,
  start: number,
  end: number,
) {
  if (
    !Number.isInteger(sampleRate) ||
    sampleRate < 8000 ||
    sampleRate > 192000 ||
    !channels.length ||
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    end <= start ||
    end - start > 180 ||
    end > channels[0].length / sampleRate + 0.05
  )
    throw new Error(
      "Choose a clip within this recording, up to three minutes long.",
    );
  return mixToMono(
    channels.map((channel) =>
      channel.slice(
        Math.floor(start * sampleRate),
        Math.min(channel.length, Math.ceil(end * sampleRate)),
      ),
    ),
  );
}
export function wavFile(samples: Float32Array, sampleRate: number) {
  const buffer = new ArrayBuffer(44 + samples.length * 2),
    view = new DataView(buffer);
  const word = (at: number, text: string) => {
    for (let i = 0; i < text.length; i++)
      view.setUint8(at + i, text.charCodeAt(i));
  };
  word(0, "RIFF");
  view.setUint32(4, buffer.byteLength - 8, true);
  word(8, "WAVE");
  word(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  word(36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((sample, i) => {
    const bounded = Math.max(-1, Math.min(1, sample));
    view.setInt16(
      44 + i * 2,
      Math.round(bounded * (bounded < 0 ? 32768 : 32767)),
      true,
    );
  });
  return new Blob([buffer], { type: "audio/wav" });
}
export async function createAudioClip(blob: Blob, start: number, end: number) {
  const context = new AudioContext();
  try {
    const audio = await context.decodeAudioData(await blob.arrayBuffer());
    return wavFile(
      clipSamples(
        Array.from({ length: audio.numberOfChannels }, (_, i) =>
          audio.getChannelData(i),
        ),
        audio.sampleRate,
        start,
        end,
      ),
      audio.sampleRate,
    );
  } finally {
    await context.close();
  }
}
