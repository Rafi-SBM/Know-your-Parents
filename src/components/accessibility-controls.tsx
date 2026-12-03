import { tr } from "@/lib/i18n";
import { Accessibility, Check } from "lucide-react";
import { usePreference } from "@/lib/device-preferences";
export function ParentModeToggle() {
  const [enabled, setEnabled] = usePreference("parent-mode", false);
  return (
    <button
      className="parent-mode-toggle"
      aria-label={tr("Simple parent mode")}
      aria-pressed={Boolean(enabled)}
      onClick={() => setEnabled(!enabled)}
    >
      <Accessibility size={21} />
      <span>{enabled ? tr("Simple mode on") : tr("Simple mode")}</span>
      {enabled && <Check size={15} />}
    </button>
  );
}
export function ParentModeSettings() {
  return (
    <section className="panel">
      <h2>{tr("Simple parent mode")}</h2>
      <p className="muted">
        {tr(
          "Larger text and buttons, fewer navigation choices, and one interview question at a time. The recording controls stay visible while you write or read an answer.",
        )}
      </p>
      <div className="form-actions">
        <ParentModeToggle />
      </div>
      <p className="tiny-muted">
        {tr(
          "This preference is saved on this device. You can switch back at any time.",
        )}
      </p>
    </section>
  );
}
