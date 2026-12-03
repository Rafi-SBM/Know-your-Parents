import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { createInstance } from "i18next";
import {
  INTERFACE_LANGUAGES,
  interfaceLanguage,
  REGIONAL_PREVIEW_LANGUAGES,
  REGIONAL_PREVIEW_NOTES,
} from "../src/lib/languages";
import { translateInterfaceMessage } from "../src/lib/interface-translation";
const english = JSON.parse(
  await readFile("src/locales/en.json", "utf8"),
) as Record<string, string>;
test("language selection has forty Indian languages plus English, with at most two coverage anchors per state", () => {
  assert.equal(INTERFACE_LANGUAGES.length, 41);
  assert.equal(new Set(INTERFACE_LANGUAGES.map((l) => l.code)).size, 41);
  const states = new Map<string, number>();
  for (const language of INTERFACE_LANGUAGES)
    if (language.state)
      states.set(language.state, (states.get(language.state) || 0) + 1);
  assert.ok([...states.values()].every((count) => count <= 2));
  assert.deepEqual(
    INTERFACE_LANGUAGES.filter((l) => l.dir === "rtl")
      .map((l) => l.code)
      .sort(),
    ["ks", "sd", "ur"],
  );
  assert.equal(interfaceLanguage("not-a-language").code, "en");
  for (const code of REGIONAL_PREVIEW_LANGUAGES)
    assert.ok(REGIONAL_PREVIEW_NOTES[code]);
});
test("every language pack covers interface messages and preserves interpolation slots", async () => {
  const slots = (text: string) =>
    [...text.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]).sort();
  for (const language of INTERFACE_LANGUAGES) {
    const catalog = JSON.parse(
      await readFile(`src/locales/${language.code}.json`, "utf8"),
    ) as Record<string, string>;
    for (const key of Object.keys(english)) {
      assert.equal(
        typeof catalog[key],
        "string",
        `${language.code}: missing ${key}`,
      );
      assert.ok(catalog[key].trim(), `${language.code}: empty ${key}`);
      assert.deepEqual(
        slots(catalog[key]),
        slots(key),
        `${language.code}: damaged interpolation in ${key}`,
      );
    }
    if (language.code !== "en")
      assert.notEqual(
        catalog["What was your childhood home like?"],
        "What was your childhood home like?",
      );
    const instance = createInstance();
    await instance.init({
      lng: language.code,
      fallbackLng: "en",
      keySeparator: false,
      nsSeparator: false,
      resources: {
        en: { translation: english },
        [language.code]: { translation: catalog },
      },
      interpolation: { escapeValue: false },
    });
    const question = translateInterfaceMessage(
      instance,
      english,
      "Question {{current}} of {{total}}",
      { current: 2, total: 5 },
    );
    assert.ok(
      question.includes("2") &&
        question.includes("5") &&
        !question.includes("{{"),
      language.code,
    );
    const personal = "A family name with {{braces}} and <tag> characters";
    assert.equal(
      translateInterfaceMessage(instance, english, personal),
      personal,
    );
    assert.equal(translateInterfaceMessage(instance, english, undefined), "");
    if (language.code !== "en") {
      const withoutPause = { ...catalog };
      delete withoutPause.Pause;
      instance.removeResourceBundle(language.code, "translation");
      instance.addResourceBundle(language.code, "translation", withoutPause);
      assert.equal(
        translateInterfaceMessage(instance, english, "Pause"),
        "Pause",
      );
    }
  }
});
test("every supported script has an offline font and its open-source license", async () => {
  for (const font of new Set(INTERFACE_LANGUAGES.map((l) => l.font))) {
    if (font === "Latin") {
      await access("public/fonts/roboto-latin-variable.woff2");
      continue;
    }
    await access(`public/fonts/indic/${font}.woff2`);
    const license = await readFile(
      `public/fonts/indic/${font}-OFL.txt`,
      "utf8",
    );
    assert.ok(license.includes("SIL OPEN FONT LICENSE"));
  }
});
