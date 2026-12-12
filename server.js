import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import { NewMessage } from "telegram/events/index.js";
import { EditedMessage } from "telegram/events/EditedMessage.js";
import { DeletedMessage } from "telegram/events/DeletedMessage.js";
import "dotenv/config";
import { processMessage } from "./src/modules/processor.js";
import {
  initSettings,
  onNewSettings,
  onEditedSettings,
  onDeletedSettings,
} from "./src/config/setting.js";

const apiId = Number(process.env.API_ID);
const apiHash = process.env.API_HASH;
const stringSession = new StringSession(process.env.SESSION_STRING || "");

const client = new TelegramClient(stringSession, apiId, apiHash, {
  connectionRetries: 5,
});

await client.start();
console.log("Assistant is running!");

const me = await client.getMe();
const myId = me.id.toString();
const isSaved = (msg) => msg.peerId?.userId?.toString() === myId;

async function resolveInputChat(msg) {
  const peerId = msg.chatId?.toString();
  const cachedInputChat = msg.inputChat;
  if (cachedInputChat) return cachedInputChat;

  const messageInputChat = await msg.getInputChat();
  if (messageInputChat) return messageInputChat;

  if (peerId) {
    for await (const dialog of client.iterDialogs({ limit: 1000 })) {
      if (dialog.id?.toString() === peerId) return dialog.inputEntity;
    }
  }

  throw new Error(`Could not resolve an input chat for message ${msg.id}.`);
}

await initSettings(client);

// НОВОЕ
client.addEventHandler(async (event) => {
  const msg = event.message;
  if (!msg?.message) return;

  if (isSaved(msg)) {
    await onNewSettings(client, msg);
    return;
  }
  if (!msg.out) return;

  try {
    const updatedText = await processMessage(msg.message);
    if (updatedText && updatedText !== msg.message) {
      const inputChat = await resolveInputChat(msg);
      await client.editMessage(inputChat, { message: msg.id, text: updatedText });
    }
  } catch (err) {
    console.error("Failed to process message:", err.message);
  }
}, new NewMessage({}));

// ИЗМЕНЕНО
client.addEventHandler((event) => {
  const msg = event.message;
  if (msg && isSaved(msg)) onEditedSettings(msg);
}, new EditedMessage({}));

// УДАЛЕНО
client.addEventHandler(async (event) => {
  if (event.peer) return; // удаление в канале, не наше
  await onDeletedSettings(client, event.deletedIds);
}, new DeletedMessage({}));
