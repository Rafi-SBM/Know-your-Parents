export interface InterfaceLanguage {
  code: string;
  name: string;
  nativeName: string;
  state: string | null;
  dir: "ltr" | "rtl";
  font: string;
}
const row = (
  code: string,
  name: string,
  nativeName: string,
  state: string | null,
  font = "Devanagari",
  dir: "ltr" | "rtl" = "ltr",
): InterfaceLanguage => ({ code, name, nativeName, state, font, dir });
export const INTERFACE_LANGUAGES: InterfaceLanguage[] = [
  row("en", "English", "English", null, "Latin"),
  row("hi", "Hindi", "हिन्दी", "Haryana"),
  row("bn", "Bengali", "বাংলা", "West Bengal", "Bengali"),
  row("mr", "Marathi", "मराठी", "Maharashtra"),
  row("te", "Telugu", "తెలుగు", "Andhra Pradesh", "Telugu"),
  row("ta", "Tamil", "தமிழ்", "Tamil Nadu", "Tamil"),
  row("gu", "Gujarati", "ગુજરાતી", "Gujarat", "Gujarati"),
  row("ur", "Urdu", "اردو", "Telangana", "Arabic", "rtl"),
  row("kn", "Kannada", "ಕನ್ನಡ", "Karnataka", "Kannada"),
  row("or", "Odia", "ଓଡ଼ିଆ", "Odisha", "Odia"),
  row("ml", "Malayalam", "മലയാളം", "Kerala", "Malayalam"),
  row("pa", "Punjabi", "ਪੰਜਾਬੀ", "Punjab", "Gurmukhi"),
  row("as", "Assamese", "অসমীয়া", "Assam", "Bengali"),
  row("mai", "Maithili", "मैथिली", "Bihar"),
  row("sat", "Santali", "ᱥᱟᱱᱛᱟᱲᱤ", "Jharkhand", "OlChiki"),
  row("ks", "Kashmiri", "کٲشُر", "Jammu and Kashmir", "Arabic", "rtl"),
  row("ne", "Nepali", "नेपाली", "Sikkim"),
  row("sd", "Sindhi", "سنڌي", null, "Arabic", "rtl"),
  row("doi", "Dogri", "डोगरी", "Jammu and Kashmir"),
  row("gom", "Konkani", "कोंकणी", "Goa"),
  row("mni", "Meitei", "ꯃꯤꯇꯩꯂꯣꯟ", "Manipur", "MeeteiMayek"),
  row("brx", "Bodo", "बड़ो", "Assam"),
  row("sa", "Sanskrit", "संस्कृतम्", null),
  row("bho", "Bhojpuri", "भोजपुरी", "Uttar Pradesh"),
  row("awa", "Awadhi", "अवधी", "Uttar Pradesh"),
  row("mwr", "Marwari", "मारवाड़ी", "Rajasthan"),
  row("mag", "Magahi", "मगही", "Bihar"),
  row("hne", "Chhattisgarhi", "छत्तीसगढ़ी", "Chhattisgarh"),
  row("bgc", "Haryanvi", "हरियाणवी", "Haryana"),
  row("gbm", "Garhwali", "गढ़वळि", "Uttarakhand"),
  row("kfy", "Kumaoni", "कुमाऊँनी", "Uttarakhand"),
  row("kha", "Khasi", "Khasi", "Meghalaya", "Latin"),
  row("grt", "Garo", "A·chik", "Meghalaya", "Latin"),
  row("lus", "Mizo", "Mizo ṭawng", "Mizoram", "Latin"),
  row("trp", "Kokborok", "Kokborok", "Tripura", "Latin"),
  row("tcy", "Tulu", "ತುಳು", "Karnataka", "Kannada"),
  row("kfr", "Kutchi", "કચ્છી", "Gujarat", "Gujarati"),
  row("spv", "Sambalpuri", "ସମ୍ବଲପୁରୀ", "Odisha", "Odia"),
  row("anp", "Angika", "अंगिका", "Jharkhand"),
  row("gon", "Gondi", "गोंडी", "Madhya Pradesh"),
  row("bhb", "Bhili", "भीली", "Madhya Pradesh"),
];
export function interfaceLanguage(code: string) {
  return (
    INTERFACE_LANGUAGES.find((language) => language.code === code) ||
    INTERFACE_LANGUAGES[0]
  );
}
export const REGIONAL_PREVIEW_LANGUAGES = new Set([
  "mag",
  "hne",
  "bgc",
  "gbm",
  "kfy",
  "kfr",
  "spv",
  "anp",
]);
export const REGIONAL_PREVIEW_NOTES: Record<string, string> = {
  mag: "ई भाषा-पैक अभी मसौदा हइ। कुछ बात नजदीकी भाषा से बदलल गेल हइ। मूल भाषा बोले वाला से जाँच जरूरी हइ। अंग्रेजी कबो चुन सकऽ हइ।",
  hne: "ये बोली के शब्द अभी मसौदा म हें। कुछ शब्द नजिक के भाषा ले लिए गे हें। अपन बोली बोले वाले ले जाँच करवावव। अंग्रेजी कभू घलो चुन सकथव।",
  bgc: "यो बोली पैक अभी मसौदा सै। कुछ बातां दूसरी नजदीकी बोली तै ली गई सैं। इसनै बोली जाणण वाले तै जँचवा ल्यो। अंग्रेजी कदे भी चुण सको सो।",
  gbm: "यु बोली-पैक अभी मसौदा छ। कै शब्द नजीक की भाषा बटि बदल्या छन। अपणी बोली जाणण वाळा बटि जाँच करावा। अंग्रेजी कभि भी चुन्न सकदा छा।",
  kfy: "यो बोली-पैक अभी मसौदा छ। के शब्द नजिक की भाषा बटी लिया छन। अपण बोली जाणन वालन बटी जाँच करौ। अंग्रेजी कभै लै चुण सकछा।",
  anp: "ई भाषा-पैक अभी मसौदा छै। कुछ शब्द नजदीकी भाषा से बदललो गेलै छै। अपन भाषा बोले वाला से जाँच कराबियै। अंग्रेजी कभीयो चुनि सकै छियै।",
  kfr: "હી બોલી-પેક હજી મસૌદો આય. કાંઇ શબ્દો નેડી ભાષા માંથી લીધા આય. અપણી બોલી જાણનાર પાસે તપાસ કરાવજો. અંગ્રેજી ક્યારેય ચુંડી શકો થા.",
  spv: "ଇ ଭାଷା ପ୍ୟାକ୍ ଏବେ ଖସଡ଼ା ଆଏ। କିଛି ଶବ୍ଦ ପାଖର ଭାଷାରୁ ନିଆହେଇଛେ। ନିଜର ଭାଷା ଜାଣିଥିବା ଲୋକ୍‌ଙ୍କେ ଦେଖେଇକରି ଯାଞ୍ଚ କରା। ଇଂରାଜୀ ଯେତେବେଳେ ଚାହେଁ ବାଛିପାରବ।",
};
