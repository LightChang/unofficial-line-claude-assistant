[繁體中文](README.md) ｜ **English** ｜ [日本語](README.ja.md)

# Unofficial LINE Claude Assistant

Let Claude read and answer your LINE messages for you. Every message it wants to send is shown to you first, and goes out only after you say yes.

> **This is not an official LINE or Anthropic product.** Connecting to LINE this way may get your account restricted or suspended, so **try it with an account you don't mind losing first**.

## 1. Install (once)

This sets up the code and the cloud environment. You won't need to do it again.

**You need**: a computer with Chrome, a paid Claude account ([which plans work](https://code.claude.com/docs/en/claude-code-on-the-web)), and [Claude in Chrome](https://claude.com/claude-in-chrome) installed. No GitHub account yet? No problem: you'll be walked through signing up.

Paste the text below into Claude in Chrome. It installs everything and opens your first conversation; then scan the QR code as in step 3 of "Start it" below.

<details>
<summary><b>Show the install text</b></summary>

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

</details>

No Claude in Chrome, or want to set it up step by step yourself? See [this guide](docs/cloud.md) (in Chinese).

## 2. Start it (every time)

Once installed, it takes three steps each time:

1. Open a new conversation at [claude.ai/code](https://claude.ai/code) and pick the `line-assistant` environment.
2. Send "Log me in to LINE". The first start takes a few minutes.
3. Scan the QR code on your **computer screen** with LINE on your phone (a screenshot won't work). If a PIN shows up, type it into your phone.

Once you're logged in, just say what you want, such as "any new messages?". You usually don't need to scan again in the same conversation, only when you open a new one.

## More

| You want to | Read |
|---|---|
| Check that the code is safe before scanning the QR code (recommended the first time) | [Safety check](docs/safety.en.md) |
| Know how it works, or change how it behaves | [How it works and making it your own](docs/about.en.md) |
| Update to a new version, or fix login trouble | [Cloud guide](docs/cloud.md) (in Chinese) |
| Look up settings, the API, and commands | [Technical reference](docs/reference.en.md) |
