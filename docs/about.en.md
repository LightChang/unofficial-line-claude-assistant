[繁體中文](about.md) ｜ **English** ｜ [日本語](about.ja.md)

[← Back to README](../README.en.md)

# How it works and making it your own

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

## Why copy it to your own GitHub

So you can change how Claude works for you, and decide for yourself when to update. When the author changes the code, nothing changes on your side until you click "Sync fork", so nothing gets swapped out behind your back. Your copy is public, but your LINE login and messages never go into it; they stay only on the cloud computer for that conversation.

## Make it your own

To change how Claude does things, just tell it in the conversation, for example "no emoji in replies" or "every day, start by listing messages I haven't answered". Ask it to save the change to your GitHub; it gives you a link, you open it and click "Merge pull request", and new conversations from then on follow the new way.

Your copy is public, so don't put group names, people's names, or other private details in the rules. And don't remove rules that protect you, such as "show me every message before sending".
