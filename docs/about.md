**繁體中文** ｜ [English](about.en.md) ｜ [日本語](about.ja.md)

[← 回 README](../README.md)

# 運作架構與自己調整

## 運作架構

```mermaid
flowchart LR
    GitHub["GitHub<br/>你複製的專案"] -->|程式和規則| Session
    subgraph Session["Claude 雲端主機"]
        Claude["Claude"] <-->|讀訊息、發訊息| Service["LINE 連線程式"]
    end
    Service <-->|只連 LINE| LINE["LINE"]
```

- **GitHub**：放程式，還有 Claude 的做事規則。雲端主機跑的是你 GitHub 上的專案。
- **Claude 雲端主機**：Claude 跟 LINE 連線程式裝在同一台雲端主機，Claude 讀訊息、發訊息都透過這支程式。主機只連得到 LINE，另外就是安裝時要用的網站。
- **LINE**：程式是用你的 LINE 帳號登入，訊息一樣經過 LINE 收發。
- Claude 讀過的訊息會送到 Anthropic 處理。不想讓 Claude 看的聊天室，就不要叫它讀。

## 為什麼要複製到自己的 GitHub

這樣你可以自己調整 Claude 的做事規則，也能自己決定什麼時候更新。原作者改了程式，要等你按「Sync fork」才會換成新版，不會被偷偷換掉。複製出來的專案是公開的，不過 LINE 登入資料和訊息不會放進去，只留在當次對話的雲端主機上。

## 自己調整

想讓 Claude 換個做法，直接在對話裡講就好，像是「回覆不要加 emoji」「每天先整理哪些訊息還沒回」。叫它改好存回你的 GitHub，它會給你一個網址，點進去按「Merge pull request」，之後開的新對話就會照新的做。

你的專案是公開的，規則裡不要寫群組名稱、人名這類私人資料。「送出前要先給你看」這類保護你的規則也不要拿掉。
