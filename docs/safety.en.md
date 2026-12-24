[繁體中文](safety.md) ｜ **English** ｜ [日本語](safety.ja.md)

[← Back to README](../README.en.md)

# Safety check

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
- If you find a problem, please report it privately as described in the [security policy](../SECURITY.md).
