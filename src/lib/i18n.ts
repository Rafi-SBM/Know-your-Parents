import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import english from "../locales/en.json";
import { interfaceLanguage, INTERFACE_LANGUAGES } from "./languages";
import { readPreference, writePreference } from "./device-preferences";
import { translateInterfaceMessage } from "./interface-translation";
const loaders = import.meta.glob<{ default: Record<string, string> }>(
  "../locales/*.json",
);
void i18next
  .use(initReactI18next)
  .init({
    lng: "en",
    fallbackLng: "en",
    resources: { en: { translation: english } },
    keySeparator: false,
    nsSeparator: false,
    initAsync: false,
    interpolation: { escapeValue: false },
    returnNull: false,
    react: { useSuspense: false },
  });
export function tr(
  source: string | undefined,
  values?: Record<string, unknown>,
): string {
  return translateInterfaceMessage(i18next, english, source, values);
}
let latestRequest = 0;
export async function changeInterfaceLanguage(code: string, persist = true) {
  if (!INTERFACE_LANGUAGES.some((language) => language.code === code))
    throw new Error("This interface language is not supported.");
  const request = ++latestRequest;
  if (!i18next.hasResourceBundle(code, "translation")) {
    const load = loaders[`../locales/${code}.json`];
    if (!load)
      throw new Error(
        "This language pack is unavailable. Your current language has not changed.",
      );
    const { default: catalog } = await load();
    i18next.addResourceBundle(code, "translation", catalog);
  }
  if (request !== latestRequest) return;
  await i18next.changeLanguage(code);
  const language = interfaceLanguage(code);
  document.documentElement.lang = code === "mni" ? "mni-Mtei" : code;
  document.documentElement.dir = language.dir;
  document.documentElement.dataset.interfaceFont = language.font;
  if (persist) writePreference("language", code);
}
export async function initializeInterfaceLanguage() {
  const saved = readPreference("language", "en");
  try {
    await changeInterfaceLanguage(
      typeof saved === "string" ? interfaceLanguage(saved).code : "en",
      false,
    );
  } catch {
    await changeInterfaceLanguage("en", false);
  }
}
export default i18next;
