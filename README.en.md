[繁體中文](README.md) ｜ **English** ｜ [日本語](README.ja.md)

# Unofficial LINE Claude Assistant

Let Claude read and answer your LINE messages for you. Every message it wants to send is shown to you first, and goes out only after you say yes.

> **This is not an official LINE or Anthropic product.** Connecting to LINE this way may get your account restricted or suspended, so **try it with an account you don't mind losing first**.

**Jump to**: [Install](#using-it-from-claude-code-on-the-web)｜[How it works](#how-it-works)｜[Make it your own](#make-it-your-own)｜[Safety](#safety-check)｜[Technical reference](docs/reference.en.md)

## Using it from Claude Code on the web

**You need**: a computer with Chrome, a paid Claude account ([which plans work](https://code.claude.com/docs/en/claude-code-on-the-web)), and [Claude in Chrome](https://claude.com/claude-in-chrome) installed. No GitHub account yet? No problem: you'll be walked through signing up.

**Why copy it to your own GitHub**: so you can change how Claude works for you, and decide for yourself when to update. When the author changes the code, nothing changes on your side until you click "Sync fork", so nothing gets swapped out behind your back. Your copy is public, but your LINE login and messages never go into it; they stay only on the cloud computer for that conversation.

**1. Install**: paste this into Claude in Chrome.

```text
Please install Unofficial LINE Claude Assistant for me. Tell me before every click that confirms something. Whenever an email, password, verification code, or "are you human" check comes up, stop and let me fill it in myself.
1. Open https://github.com. If I have no account, open https://github.com/signup and let me sign up; if I'm not signed in, let me sign in.
2. Open https://github.com/LightChang/unofficial-line-claude-assistant and check the list next to the Fork button to see whether I've already copied it. If I have, use that copy, and if the page says it's behind, click "Sync fork" to update it. If I haven't, click "Fork" to copy it to my GitHub, keeping the same name.
3. Open https://claude.ai/code. If it asks me to connect GitHub, follow the screen; for access, choose "Only select repositories" and tick only the unofficial-line-claude-assistant I just copied.
4. Open the environment menu. If there's already a line-assistant environment, skip to step 7. Otherwise choose "Add environment", name it line-assistant, and add unofficial-line-claude-assistant under repositories.
5. Under network access choose "Limited", paste these four lines into allowed domains, tick "Allow package managers", and click "Done":
*.line-apps.com
*.line.naver.jp
*.line.me
*.line-scdn.net
6. Leave environment variables empty and click "Add environment".
7. Start a new conversation with the line-assistant environment and the unofficial-line-claude-assistant repository, and send "Set up LINE for me". Once Claude starts answering you're done; I'll take it from there.
```

**2. Log in to LINE**: Claude sends you a QR code. Scan the one on your **computer screen** with LINE on your phone (a screenshot won't work). If a PIN shows up, type it into your phone. We suggest doing the [safety check](#safety-check) before you scan.

**After that**: open a new conversation at claude.ai/code and pick the `line-assistant` environment. Each new conversation needs one QR scan. When there's a new version, click "Sync fork" on the copy in your GitHub.

No Claude in Chrome, or want to set it up step by step yourself? See [this guide](docs/cloud.md) (in Chinese).

## How it works

```mermaid
flowchart LR
    GitHub["GitHub<br/>your copy"] -->|code and rules| Session
    subgraph Session["Claude cloud computer"]
        Claude["Claude"] <-->|read and send messages| Service["LINE connector"]
    end
    Service <-->|LINE only| LINE["LINE"]
```

- **GitHub** holds the code and the rules Claude follows. The cloud computer runs the copy in your GitHub.
- **Claude cloud computer**: Claude and the LINE connector run on the same cloud computer, and Claude reads and sends messages through the connector. Apart from the sites needed for installing, it can only reach LINE.
- **LINE**: the connector logs in with your LINE account, and messages go through LINE as usual.
- Messages Claude reads are sent to Anthropic for processing. If there's a chat you don't want Claude to see, don't ask it to read that one.

## Make it your own

To change how Claude does things, just tell it in the conversation, for example "no emoji in replies" or "every day, start by listing messages I haven't answered". Ask it to save the change to your GitHub; it gives you a link, you open it and click "Merge pull request", and new conversations from then on follow the new way.

Your copy is public, so don't put group names, people's names, or other private details in the rules. And don't remove rules that protect you, such as "show me every message before sending".

## Safety check

This project touches your LINE account, so don't just take the instructions' word for it. Once the conversation is open and **before you scan the QR code**, send this to Claude:

```text
Before I log in to LINE, check this project's code for real, not just its instructions:
1. Which websites does it send data to? Apart from LINE and this computer itself, does anything go anywhere else?
2. Could my LINE login, my messages, the QR code, or the PIN be saved, uploaded, or sent anywhere else?
3. What does the install program that runs at the start of every conversation actually do?
4. Are the outside components it uses pinned to fixed versions? Do any have known serious security holes?
5. What changed recently? Anything suspicious?
If you find problems, list them with evidence. If not, tell me which files you checked and what checks you ran.
```

## Safety notes

- Your LINE login is as good as your LINE account itself. Never give it to anyone.
- The cloud computer can only reach LINE and the sites needed for installing, but it isn't completely sealed off: those sites include GitHub and others, and Claude itself and any other connectors you turned on in Claude (like Gmail) aren't limited by this.
- If you find a problem, please report it privately as described in the [security policy](SECURITY.md).
