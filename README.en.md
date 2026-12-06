[繁體中文](README.md) ｜ **English** ｜ [日本語](README.ja.md)

# Unofficial LINE Claude Assistant

Let Claude manage your LINE messages: in a Claude Code cloud session it finds chats, reads messages, and drafts replies, and every message is sent only after you confirm it. It can also run on your own computer as a LINE web client.

> **Unofficial project**, not affiliated with LINE or Anthropic. It uses unofficial LINE APIs and may cause account restrictions or bans; **try it with a secondary account first**.

**Quick navigation**: [Using it from Claude Code on the web](#using-it-from-claude-code-on-the-web)｜[Features](#features)｜[Running on your own computer](#running-on-your-own-computer)｜[Security notes](#security-notes)｜[Technical reference](docs/reference.en.md)｜[Security policy](SECURITY.md)

## Using it from Claude Code on the web

No computer of your own needed: in a cloud session on [claude.ai/code](https://claude.ai/code), Claude finds chats, reads messages, and drafts replies for you (every message is sent only after you confirm it).

1. **Fork** this repo to your GitHub account and install the [Claude GitHub App](https://github.com/apps/claude) on your fork.
2. Create a cloud environment on claude.ai/code: set **Network access** to **Limited**, check **Allow package managers**, and add `*.line-apps.com`, `*.line.naver.jp`, `*.line.me`, `*.line-scdn.net` to **Allowed domains**.
3. Start a new session with that environment and your fork, and send any message (for example, "Show me my new LINE messages"). Installation, build, and startup happen automatically.
4. When Claude sends you a QR code, scan it with LINE on your phone (if you are viewing on your phone, save the image to your photos and pick it from the album in LINE's QR code reader); if a PIN appears, enter it on your phone.

You do not need to scan again within the same session; each new session requires one scan. Details, caveats, and advanced settings: [docs/cloud.md](docs/cloud.md) (Traditional Chinese).

## Features

- **Claude as your operator**: find chats, read recent messages, watch for new messages (by default reporting only direct messages and messages that @mention you), and draft replies that are sent only after you confirm. Reading never sends read receipts.
- **Web client**: QR login, chat and friend lists, live and historical messages, sending text/images/videos/stickers, inline display of received images/GIFs/videos/voice messages, read and unread status, @mentions, replies, reactions, unsending, message search, desktop notifications, a mobile layout, and PWA installation.
- **Bot API** (`/api/ws`, off by default) and a **terminal CLI**.

See the [technical reference](docs/reference.en.md) for detailed behavior and limits.

## Running on your own computer

Requires Node.js **≥ 22** and npm.

```sh
git clone https://github.com/<your-account>/unofficial-line-claude-assistant.git
cd unofficial-line-claude-assistant
./linejs.sh start        # Windows: .\linejs.ps1 start; installs and builds automatically when needed
```

Open `http://127.0.0.1:3789`, click 「產生登入 QR code」 (Generate login QR code), scan it with LINE on your phone, and enter the PIN shown on the page.

```sh
./linejs.sh stop         # stop the service
./linejs.sh restart      # restart
./linejs.sh login        # log in with a QR code shown in the terminal (service must be running)
./linejs.sh logout       # log out and delete local login data
./linejs.sh help         # show usage
```

Claude Code on your computer can also operate LINE through `node scripts/agent.mjs`; see [CLAUDE.md](CLAUDE.md) (in Chinese) for the rules. Configuration, the bot API, and the CLI are covered in the [technical reference](docs/reference.en.md).

## Security notes

- `session.json` (login data) is a credential for your entire LINE account: keep it at mode `600`, never commit or share it.
- Once the bot API is enabled, `config.yaml` contains a plaintext token; never commit or share it either.
- The service listens only on `127.0.0.1` by default. The web interface has no password, so changing the listen address lets anyone who can reach it operate your LINE account.
- See [docs/cloud.md](docs/cloud.md) (in Chinese) for cloud caveats and [SECURITY.md](SECURITY.md) for reporting vulnerabilities.

## Development and licensing

See [AGENTS.md](AGENTS.md) (in Chinese) for engineering and security rules.

This project is a modified version of [LINE.js](https://github.com/JS-PACKAGE/LINE.js), licensed under **Apache-2.0** as specified by the root [LICENSE](LICENSE); see [NOTICE](NOTICE) for the changes. The packages **@evex/linejs** and **@evex/linejs-types** are licensed under **MIT**, independently of this work; see the [upstream license](https://github.com/evex-dev/linejs/blob/v3.5.0/LICENSE). No npm/JSR package is published.
