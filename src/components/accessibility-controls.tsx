import { Accessibility, Check } from "lucide-react";
import { usePreference } from "@/lib/device-preferences";
export function ParentModeToggle() {
  const [enabled, setEnabled] = usePreference("parent-mode", false);
  return (
    <button
      className="parent-mode-toggle"
      aria-pressed={Boolean(enabled)}
      onClick={() => setEnabled(!enabled)}
    >
      <Accessibility size={21} />
      <span>{enabled ? "Simple mode on" : "Simple mode"}</span>
      {enabled && <Check size={15} />}
    </button>
  );
}
export function ParentModeSettings() {
  return (
    <section className="panel">
      <h2>Simple parent mode</h2>
      <p className="muted">
        Larger text and buttons, fewer navigation choices, and one interview
        question at a time. The recording controls stay visible while you write
        or read an answer.
      </p>
      <div className="form-actions">
        <ParentModeToggle />
      </div>
      <p className="tiny-muted">
        This preference is saved on this device. You can switch back at any
        time.
      </p>
    </section>
  );
}
