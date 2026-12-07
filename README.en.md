[繁體中文](README.md) ｜ **English** ｜ [日本語](README.ja.md)

# Unofficial LINE Claude Assistant

Let Claude manage your LINE messages: in a Claude Code cloud session it finds chats, reads messages, and drafts replies, and every message is sent only after you confirm it. It can also run on your own computer as a LINE web client.

> **Unofficial project**, not affiliated with LINE or Anthropic. It uses unofficial LINE APIs and may cause account restrictions or bans; **try it with a secondary account first**.

**Quick navigation**: [Using it from Claude Code on the web](#using-it-from-claude-code-on-the-web)｜[Security self-check](#security-self-check-recommended-before-logging-in)｜[Features](#features)｜[Running on your own computer](#running-on-your-own-computer)｜[Security notes](#security-notes)｜[Technical reference](docs/reference.en.md)｜[Security policy](SECURITY.md)

## Using it from Claude Code on the web

No computer of your own needed: in a cloud session on [claude.ai/code](https://claude.ai/code), Claude finds chats, reads messages, and drafts replies for you (every message is sent only after you confirm it).

1. **Fork** this repo to your GitHub account.
2. On [claude.ai/code](https://claude.ai/code), start a new session with your fork as the repository (if it is not listed, follow the prompt to grant the Claude GitHub App access to it), and send a message such as "Set up LINE for me".
3. Installation is automatic. If the cloud environment does not allow LINE yet (a new account's default environment does not), Claude walks you through creating one (about a minute); pick that environment for later sessions.
4. When Claude sends you a QR code, show it on a **computer** with claude.ai open and scan the screen with LINE on your phone (LINE does not accept a phone screenshot or an image picked from the album for login); if a PIN appears, enter it on your phone.

You do not need to scan again within the same session; each new session requires one scan.

**Updating**: click **Sync fork** on your fork's GitHub page; in a session that is already open, send "Update to the latest version". See [docs/cloud.md (Updating)](docs/cloud.md#更新到新版).

**Have the Claude in Chrome extension?** Paste this into it to do steps 1–3 automatically:

```text
Please set up Unofficial LINE Claude Assistant for me, and tell me before each confirming click:
1. Open https://github.com/LightChang/unofficial-line-claude-assistant, click Fork, and create it under my GitHub account without renaming it.
2. Open https://claude.ai/code and choose "Add environment" from the environment menu below the input box.
3. Name it line-assistant; under Repositories click Add and add my new fork unofficial-line-claude-assistant (if it is missing, follow the prompt to grant the Claude GitHub App access).
4. Under Network access choose Limited, put these four lines in Allowed domains, check "Allow package managers", and click Done:
*.line-apps.com
*.line.naver.jp
*.line.me
*.line-scdn.net
5. Leave environment variables empty and click "Add environment".
```

Then start a new session on claude.ai/code with the `line-assistant` environment and your fork, send "Set up LINE for me", and continue with step 4.

Details, caveats, and advanced settings: [docs/cloud.md](docs/cloud.md) (Traditional Chinese).

## Security self-check (recommended before logging in)

This project touches your LINE account, so do not rely on this README alone. After the session starts and **before you scan the QR code**, send this to Claude so it inspects the code itself:

```text
Before I log in to LINE, please inspect this repo with your own tools instead of quoting the README:
1. Which URLs do src, web, scripts, .claude/settings.json and package.json connect to? Apart from LINE's domains and local 127.0.0.1, is any data sent anywhere else?
2. Can session.json (login data), message contents, the QR code or the PIN end up in logs, files, git, or anywhere else?
3. What do the SessionStart hook (scripts/cloud-start.sh) and the npm install actually run? Do any dependencies have install scripts?
4. Are all dependency versions pinned? Run npm audit: are there any high or critical advisories?
5. What did the recent commits change, and does anything look suspicious?
List any problems with evidence; if there are none, say which files you checked and which commands you ran.
```

A second layer of protection: an environment set up as in "Using it from Claude Code on the web" only allows LINE's domains and package managers, which greatly narrows where code can connect. It is not full isolation: the package-manager defaults also include cloud storage and GitHub domains, and the Anthropic API and any MCP connectors you enable are not restricted by that list. Report problems privately as described in [SECURITY.md](SECURITY.md).

## Features

- **Claude as your operator**: find chats, read recent messages, watch for new messages (by default reporting only direct messages and messages that @mention you or @All), and draft replies that are sent only after you confirm. Reading never sends read receipts.
- **Web client**: QR login, chat and friend lists, live and historical messages, sending text/images/videos/stickers, inline display of received images/GIFs/videos/voice messages, read and unread status, @mentions, replies, reactions, unsending, message search, desktop notifications, a mobile layout, and PWA installation.
- **Bot API** (`/api/ws`, off by default) and a **terminal CLI**.

See the [technical reference](docs/reference.en.md) for detailed behavior and limits.

## Running on your own computer

Requires Node.js **≥ 22** and npm.

```sh
git clone https://github.com/<your-account>/unofficial-line-claude-assistant.git
cd unofficial-line-claude-assistant
./linejs.sh start        # Windows: .\linejs.ps1 start; runs in the foreground, so use another terminal for the commands below; installs and builds automatically when needed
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
