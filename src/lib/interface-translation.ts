import type { i18n } from "i18next";
export function translateInterfaceMessage(
  instance: i18n,
  english: Record<string, string>,
  source: string | undefined,
  values?: Record<string, unknown>,
) {
  if (!source) return "";
  // Only application messages are translation keys. User names, notes, and
  // unknown runtime errors must pass through literally, including braces.
  if (!Object.prototype.hasOwnProperty.call(english, source)) return source;
  return String(
    instance.t(source, {
      ...values,
      defaultValue: source,
      returnObjects: false,
    }),
  );
}
