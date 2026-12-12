# Telegram AI Assistant

A personal Telegram userbot built with Node.js, GramJS (MTProto), and the Google Gemini API. It intercepts your outgoing messages to automatically fix grammar or translate text on the fly.

## Features

- **Auto-Grammar:** Automatically corrects grammar, spelling, and punctuation in outgoing messages longer than 3 characters. Append `.gr` or `./gr` to force a grammar check manually.
- **Auto-Translate:** Translate outgoing messages before they are read by appending a language suffix to the end of your text:
  - `./uz` — Uzbek
  - `./kr` — Korean
  - `./jp` — Japanese
  - `./en` — English
  - `./ru` — Russian
  - etc adding is easy
## Installation

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/your-username/tg-assistant.git
   cd tg-assistant
   npm install
   ```

2. Create a `.env` file in the root directory and add your API keys:
   ```env
   API_ID=your_telegram_api_id
   API_HASH=your_telegram_api_hash
   GEMINI_API_KEY=your_gemini_api_key
   SESSION_STRING=
   ```

3. Run the application:
   ```bash
   node server.js
   ```
   On the first run, follow the terminal prompts to log in and copy the generated session string into `SESSION_STRING` in your `.env` file.
