import { LANGUAGES } from "../config/langs.js";
import { fixGrammar, translateText } from "../services/gemini.js";
import { state } from "../config/setting.js";

const TRANSLATE_REGEX = /\s*\.\/([a-z]{2})$/i;
const GRAMMAR_REGEX = /\s*\.\/?gr$/i;

export async function processMessage(rawText) {
  if (!rawText) return null;

  const translateMatch = rawText.match(TRANSLATE_REGEX);

  if (translateMatch) {
    const langCode = translateMatch[1].toLowerCase();
    const targetLang = LANGUAGES[langCode];

    if (targetLang) {
      const cleanText = rawText.replace(TRANSLATE_REGEX, "").trim();
      if (!cleanText) return null;
      return await translateText(cleanText, targetLang);
    }
  }

  if (GRAMMAR_REGEX.test(rawText)) {
    const cleanText = rawText.replace(GRAMMAR_REGEX, "").trim();
    if (!cleanText) return null;
    return await fixGrammar(cleanText);
  }

  if (state.translateMode === "auto") {
    const cleanText = rawText.trim();
    if (/^https?:\/\/\S+$/i.test(cleanText)) return null;
    return await translateText(cleanText, state.autoLang);
  }

  if (state.autoGrammar && rawText.trim().length > state.minChars) {
    if (/^https?:\/\/\S+$/i.test(rawText.trim())) return null;

    const corrected = await fixGrammar(rawText);
    return corrected !== rawText ? corrected : null;
  }

  return null;
}
