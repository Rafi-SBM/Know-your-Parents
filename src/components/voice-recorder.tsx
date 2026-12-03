import { tr } from "@/lib/i18n";
import { useEffect, useRef, useState } from "react";
import { Mic, Pause, Play, Square, Loader2 } from "lucide-react";
export function BlobAudio({ blob }: { blob: Blob }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return <audio src={url} controls preload="metadata" />;
}
export function VoiceRecorder({
  onClip,
  disabled = false,
  onActiveChange,
  label = "Record answer",
}: {
  onClip: (file: File, seconds: number) => Promise<void> | void;
  disabled?: boolean;
  onActiveChange?: (active: boolean) => void;
  label?: string;
}) {
  const [state, setState] = useState<
    "idle" | "starting" | "recording" | "paused" | "saving"
  >("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const secondsRef = useRef(0);
  const mounted = useRef(true);
  useEffect(() => {
    onActiveChange?.(state !== "idle");
  }, [state, onActiveChange]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (recorder.current?.state !== "inactive") recorder.current?.stop();
      stream.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);
  useEffect(() => {
    if (state !== "recording") return;
    const timer = setInterval(() => {
      secondsRef.current++;
      setSeconds(secondsRef.current);
    }, 1000);
    return () => clearInterval(timer);
  }, [state]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (recorder.current && recorder.current.state !== "inactive") {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);
  async function start() {
    setError("");
    setState("starting");
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw new Error(
          "Microphone recording is unavailable here. Use a supported browser over HTTPS.",
        );
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        s.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = s;
      const r = new MediaRecorder(s);
      recorder.current = r;
      const chunks: Blob[] = [];
      let bytes = 0;
      const complete = onClip;
      secondsRef.current = 0;
      setSeconds(0);
      r.ondataavailable = (e) => {
        if (e.data.size) {
          chunks.push(e.data);
          bytes += e.data.size;
        }
        if (bytes >= 24 * 1024 * 1024 && r.state !== "inactive") r.stop();
      };
      r.onerror = () => {
        setError("Recording was interrupted. Please check your microphone.");
        s.getTracks().forEach((t) => t.stop());
        if (mounted.current) setState("idle");
      };
      r.onstop = async () => {
        s.getTracks().forEach((t) => t.stop());
        if (mounted.current) setState("saving");
        try {
          const blob = new Blob(chunks, { type: r.mimeType });
          if (blob.size) {
            const extension = r.mimeType.includes("mp4") ? "m4a" : "webm";
            await complete(
              new File([blob], `recording-${Date.now()}.${extension}`, {
                type: r.mimeType,
              }),
              secondsRef.current,
            );
          }
        } catch (e) {
          if (mounted.current)
            setError(
              e instanceof Error ? e.message : "Could not save this recording.",
            );
        } finally {
          if (mounted.current) setState("idle");
        }
      };
      r.start(1000);
      setState("recording");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Microphone permission was not granted.",
      );
      setState("idle");
    }
  }
  const active = state === "recording" || state === "paused";
  return (
    <div className="voice-recorder">
      <div className="recorder-controls">
        {!active ? (
          <button
            type="button"
            className="button secondary"
            disabled={disabled || state !== "idle"}
            onClick={start}
          >
            {state === "saving" || state === "starting" ? (
              <Loader2 className="spin" size={18} />
            ) : (
              <Mic size={18} />
            )}{" "}
            {state === "saving"
              ? tr("Saving recording…")
              : state === "starting"
                ? tr("Opening microphone…")
                : tr(label)}
          </button>
        ) : (
          <>
            <span
              className={`recording-time ${state === "paused" ? "is-paused" : ""}`}
              role="status"
            >
              {state === "paused" ? tr("Paused") : tr("Recording")} ·{" "}
              {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
            </span>
            <button
              type="button"
              className="button secondary"
              onClick={() => {
                if (state === "recording") {
                  recorder.current?.pause();
                  setState("paused");
                } else {
                  recorder.current?.resume();
                  setState("recording");
                }
              }}
            >
              {state === "paused" ? <Play size={17} /> : <Pause size={17} />}{" "}
              {state === "paused" ? tr("Resume") : tr("Pause")}
            </button>
            <button
              type="button"
              className="button primary"
              onClick={() => {
                setState("saving");
                recorder.current?.stop();
              }}
            >
              <Square size={16} />
              {tr("Stop & save")}
            </button>
          </>
        )}
      </div>
      {active && (
        <p className="tiny-muted">
          {tr("Stop and save this recording before switching questions.")}
        </p>
      )}
      {error && (
        <p role="alert" className="status-message error">
          {tr(error)}
        </p>
      )}
    </div>
  );
}
