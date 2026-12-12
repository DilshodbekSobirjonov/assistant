
import fs from "node:fs";
import JSON5 from "json5";

export const state = {
  autoGrammar: true,
  minChars: 3,
  translateMode: "manual", 
  autoLang: "en",          
  customPrompt: "", 
};

// ...дальше без изменений
const CODE = "CFG_7f3a9k2m";
const FILE = "settings.json";
let settingsId = null; // ID сообщения с настройками

function saveFile() {
  fs.writeFileSync(FILE, JSON.stringify({ id: settingsId, settings: state }, null, 2));
}

// прочитать сообщение и запомнить его ID
function parseSettings(msg) {
  const text = msg?.message;
  if (!text?.startsWith(CODE)) return false;

  try {
    const data = JSON5.parse(text.slice(CODE.length));
    if (!data || typeof data !== "object" || Array.isArray(data)) return false;

    if (typeof data.autoGrammar === "boolean") state.autoGrammar = data.autoGrammar;
    if (Number.isInteger(data.minChars) && data.minChars >= 0) {
      state.minChars = data.minChars;
    }
    if (data.translateMode === "manual" || data.translateMode === "auto") {
      state.translateMode = data.translateMode;
    }
    if (typeof data.autoLang === "string" && data.autoLang.trim()) {
      state.autoLang = data.autoLang.trim();
    }
    if (typeof data.customPrompt === "string") {
      state.customPrompt = data.customPrompt;
    }
    settingsId = msg.id;
    saveFile();
    console.log("Настройки:", settingsId, state);
    return true;
  } catch (error) {
    console.error(
      `Invalid settings. Keep ${CODE} on the first line, followed by a JSON5 object.`,
      error.message,
    );
    return false;
  }
}

async function createSettings(client) {
  const text = CODE + "\n" + JSON.stringify(state, null, 2);
  const sent = await client.sendMessage("me", { message: text });
  settingsId = sent.id;
  saveFile();
}

export async function initSettings(client) {
  if (fs.existsSync(FILE)) {
    const saved = JSON.parse(fs.readFileSync(FILE, "utf8"));
    Object.assign(state, saved.settings);
    settingsId = saved.id;
  }

  if (settingsId) {
    const [msg] = await client.getMessages("me", { ids: [settingsId] });
    if (msg) {
      parseSettings(msg);
      return;
    }
  }

  const [found] = await client.getMessages("me", { search: CODE, limit: 1 });
  if (!parseSettings(found)) await createSettings(client);
}

export async function onNewSettings(client, msg) {
  const oldId = settingsId;
  if (!parseSettings(msg)) return;
  if (oldId && oldId !== msg.id) {
    await client.deleteMessages("me", [oldId], { revoke: true });
  }
}

export function onEditedSettings(msg) {
  if (msg.id === settingsId) parseSettings(msg);
}

export async function onDeletedSettings(client, ids) {
  if (ids.includes(settingsId)) await createSettings(client);
}
