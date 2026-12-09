**繁體中文** ｜ [English](README.en.md) ｜ [日本語](README.ja.md)

# Unofficial LINE Claude Assistant

讓 Claude 幫你看 LINE 訊息、回訊息。要送出的每一則，都會先給你看過，你說好才送。

> **這不是 LINE 或 Anthropic 官方的東西。** 用這種方式連 LINE，帳號有可能被限制或停用，**建議先拿不重要的帳號試**。

**導覽**：[安裝](#用-claude-code-雲端使用)｜[架構](#運作架構)｜[自己調整](#自己調整)｜[安全](#安全自我檢查)｜[技術參考](docs/reference.md)

## 用 Claude Code 雲端使用

**準備**：一台電腦裝 Chrome、Claude 付費帳號（[哪些方案可以用](https://code.claude.com/docs/en/claude-code-on-the-web)）、裝好 [Claude in Chrome](https://claude.com/claude-in-chrome)。沒有 GitHub 帳號沒關係，安裝時會帶你申請。

**為什麼要複製到自己的 GitHub**：這樣你可以自己調整 Claude 的做事規則，也能自己決定什麼時候更新。原作者改了程式，要等你按「Sync fork」才會換成新版，不會被偷偷換掉。複製出來的專案是公開的，不過 LINE 登入資料和訊息不會放進去，只留在當次對話的雲端主機上。

**1. 安裝**：把下面這段貼給 Claude in Chrome。

```text
幫我安裝 Unofficial LINE Claude Assistant。每次要按確認之前先跟我說；遇到要填 Email、密碼、驗證碼或真人驗證，就停下來讓我自己填。
1. 打開 https://github.com 。我沒帳號就開 https://github.com/signup 讓我申請；沒登入就讓我登入。
2. 打開 https://github.com/LightChang/unofficial-line-claude-assistant ，從 Fork 按鈕旁邊的清單看我是不是複製過了。複製過就用那個，畫面說版本比較舊的話按「Sync fork」更新；沒複製過就按「Fork」複製到我的 GitHub，名字不要改。
3. 打開 https://claude.ai/code 。叫我連結 GitHub 就照畫面做，權限選「Only select repositories」，只勾剛剛複製的 unofficial-line-claude-assistant。
4. 打開環境選單，已經有 line-assistant 就直接跳到第 7 步；沒有就選「新增環境」，名稱填 line-assistant，存放庫加入 unofficial-line-claude-assistant。
5. 網路存取選「受限」，允許的網域貼下面四行，勾「允許套件管理工具」，按「完成」：
*.line-apps.com
*.line.naver.jp
*.line.me
*.line-scdn.net
6. 環境變數不用填，按「新增環境」。
7. 開一個新對話，環境選 line-assistant、存放庫選 unofficial-line-claude-assistant，送出「幫我設定 LINE」。看到 Claude 開始回就好，後面我自己來。
```

**2. 登入 LINE**：Claude 會傳一張 QR 碼，用手機 LINE 掃**電腦螢幕**上的那張（截圖掃不了），有跳出 PIN 碼就在手機輸入。掃之前建議先做一次〈[安全自我檢查](#安全自我檢查)〉。

**之後要用**：到 claude.ai/code 開新對話，環境選 `line-assistant` 就好。每開一個新對話都要重掃一次 QR 碼。有新版時，到 GitHub 上你複製的專案按「Sync fork」。

沒有 Claude in Chrome、想自己一步步設定，看[這份說明](docs/cloud.md)。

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

## 自己調整

想讓 Claude 換個做法，直接在對話裡講就好，像是「回覆不要加 emoji」「每天先整理哪些訊息還沒回」。叫它改好存回你的 GitHub，它會給你一個網址，點進去按「Merge pull request」，之後開的新對話就會照新的做。

你的專案是公開的，規則裡不要寫群組名稱、人名這類私人資料。「送出前要先給你看」這類保護你的規則也不要拿掉。

## 安全自我檢查

這個專案會碰到你的 LINE 帳號，別只看說明就相信。開好對話、**掃 QR 碼之前**，先把這段傳給 Claude：

```text
登入 LINE 之前，幫我實際檢查這個專案的程式，不要只看說明文件：
1. 程式會把資料傳到哪些網站？除了 LINE 和這台主機本身，還有沒有傳去別的地方？
2. LINE 登入資料、訊息內容、QR 碼、PIN 碼，會不會被存起來、上傳，或傳到別的地方？
3. 每次開對話時自動跑的安裝程式，實際做了哪些事？
4. 程式用到的外部元件，版本有沒有鎖定？有沒有已知的嚴重漏洞？
5. 最近改了哪些地方？有沒有可疑的？
有問題就列出來並附上證據；沒問題的話，告訴我你查了哪些檔案、做了哪些檢查。
```

## 安全須知

- LINE 登入資料就等於你的 LINE 帳號，不要給任何人。
- 雲端主機只連得到 LINE 和安裝時要用的網站，但沒有完全隔開：那些網站裡也有 GitHub 之類的，Claude 本身和你在 Claude 開的其他連接器（像 Gmail）也不受這個限制。
- 發現問題請照[安全政策](SECURITY.md)私下通報。
