# Interface translations

The app uses the MIT-licensed i18next and react-i18next libraries with bundled JSON catalogs. There is no translation backend, paid service, runtime translation API, or remote font. Only app messages are translation keys. Names, biographies, notes, stories, quotes, and transcripts remain exactly as entered.

Language switching loads a local app asset before changing the active language. The archive components are not keyed by language, so an open interview and its recorder are preserved. English is the fallback for an unknown message. Urdu, Kashmiri, and Sindhi use right-to-left layouts. Self-hosted Noto fonts cover the scripts used by the selected languages; their SIL Open Font Licenses are in `public/fonts/indic/`.

## Coverage and review status

There are 40 selected Indian languages plus English. The selection includes all 22 scheduled languages and 18 regional languages. A state or union territory is used as a coverage anchor for at most two selections. These anchors are not exclusive language territories or restrictions on who can use a language. Sanskrit and Sindhi are treated as pan-Indian selections. This is a coverage list rather than a strict national ranking of mother-tongue populations, which Census tables group differently. See `docs/languages.md` for the exact list.

These are machine-assisted draft translations, not certified or professionally reviewed translations. Magahi, Chhattisgarhi, Haryanvi, Garhwali, Kumaoni, Angika, Kutchi, and Sambalpuri are explicitly marked as community previews. Their seed catalogs adapt related-language technical wording (Hindi, Gujarati, or Odia) and provide regional interview-question drafts. They need native-speaker editing, especially natural grammar and regional terminology. The app does not present these adapted catalogs as verified native translations.

The other initial catalogs were prepared from public interface text using translation tools: Google Translate for the supported general languages; the Central Institute of Indian Languages' Anuvadika/IndicTrans2 interface for Bodo and Kashmiri; and the Ministry of Tribal Affairs' Adi Vaani interface for Bhili, Gondi, and Garo. No family records or recordings were submitted. These sources are not runtime dependencies.

References:

- https://www.i18next.com/principles/fallback
- https://react.i18next.com/latest
- https://censusindia.gov.in/nada/index.php/catalog/10191
- https://github.com/AI4Bharat/IndicTrans2
- https://anuvadika.ciil.org/en/about
- https://adivaani.tribal.gov.in/about
- https://github.com/google/fonts

## Contributing a translation

Edit values in the matching JSON file. Keep English message keys and interpolation slots such as `{{current}}`, `{{total}}`, `{{count}}`, and `{{topic}}` unchanged. Translate complete messages where word order matters. Preserve the meaning of backup replacement and password recovery instructions. A backup password cannot be recovered and only protects the downloaded file, not access to the current browser archive.

Run `npm test` and `npm run build`. The tests check catalog completeness, non-empty text, interpolation, script fonts, and the selection limit. These checks cannot establish linguistic accuracy; native-speaker review is still needed.

Interface language and the speech recognition model's spoken-language setting are separate. A language appearing in the interface selector does not imply that Whisper Tiny can transcribe it accurately. The original audio remains the source of truth.
