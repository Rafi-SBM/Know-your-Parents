import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Languages } from "lucide-react";
import { changeInterfaceLanguage, tr } from "@/lib/i18n";
import {
  INTERFACE_LANGUAGES,
  REGIONAL_PREVIEW_LANGUAGES,
  REGIONAL_PREVIEW_NOTES,
} from "@/lib/languages";
export function LanguageSelector() {
  const { i18n } = useTranslation();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <div className="interface-language">
      <label>
        <Languages size={19} />
        <span className="visually-hidden">{tr("Interface language")}</span>
        <select
          aria-label={tr("Interface language")}
          disabled={busy}
          value={i18n.language}
          onChange={async (event) => {
            const code = event.target.value;
            setBusy(true);
            setError("");
            try {
              await changeInterfaceLanguage(code);
            } catch {
              setError(
                tr("This language pack could not be opened. Please try again."),
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          {INTERFACE_LANGUAGES.map((language) => (
            <option
              value={language.code}
              key={language.code}
              lang={language.code}
              dir={language.dir}
            >
              {language.nativeName} — {language.name}
              {REGIONAL_PREVIEW_LANGUAGES.has(language.code) ? " *" : ""}
            </option>
          ))}
        </select>
      </label>
      {busy && (
        <span className="language-status" role="status">
          {tr("Changing language…")}
        </span>
      )}
      {error && (
        <span role="alert" className="language-status error">
          {tr(error)}
        </span>
      )}
    </div>
  );
}
export function LanguageSettings() {
  const { i18n } = useTranslation();
  return (
    <section className="panel">
      <h2>{tr("Interface language")}</h2>
      <p className="muted">{tr("40 Indian languages and English")}</p>
      <div className="form-actions">
        <LanguageSelector />
      </div>
      <p className="tiny-muted">
        {tr(
          "Language saved on this device. Your family records stay in their original language.",
        )}
      </p>
      <p className="tiny-muted">
        {tr("English is always available if a translation is missing.")}
      </p>
      {REGIONAL_PREVIEW_LANGUAGES.has(i18n.language) && (
        <p className="status-message">
          {REGIONAL_PREVIEW_NOTES[i18n.language]}
          <small className="preview-english-note" lang="en" dir="ltr">
            Community preview · adapted draft wording · native-speaker review
            needed
          </small>
        </p>
      )}
    </section>
  );
}
