import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import { state } from "../config/setting.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = "gemini-3.5-flash";

function getInstruction() {
  return typeof state.customPrompt === "string"
    ? state.customPrompt.trim()
    : "";
}

function buildInstruction(task) {
  const customPrompt = getInstruction();
  return customPrompt ? `${customPrompt}\n${task}` : task;
}

export async function fixGrammar(text) {
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: text,
    config: {
      systemInstruction: buildInstruction(
        "Fix grammar, spelling, and punctuation in whatever language the text is written. Preserve the original tone, slang, and emojis. Return ONLY the corrected text without quotes or explanations. If there are no mistakes, return the exact original text.",
      ),
      temperature: 0.1,
    },
  });

  return response.text?.trim() || text;
}

export async function translateText(text, targetLanguage) {
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: text,
    config: {
      systemInstruction: buildInstruction(
        `Translate the user's text naturally into ${targetLanguage}. Preserve the original tone, slang, and emojis. Return ONLY the translated text without quotes, transliteration, or explanations.`,
      ),
      temperature: 0.2,
    },
  });

  return response.text?.trim() || text;
}
