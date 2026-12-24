**繁體中文** ｜ [English](README.en.md) ｜ [日本語](README.ja.md)

# Unofficial LINE Claude Assistant

讓 Claude 幫你看 LINE 訊息、回訊息。要送出的每一則，都會先給你看過，你說好才送。

> **這不是 LINE 或 Anthropic 官方的東西。** 用這種方式連 LINE，帳號有可能被限制或停用，**建議先拿不重要的帳號試**。

## 1. 安裝（只做一次）

把程式和雲端環境裝好，之後不用再裝。

**準備**：一台電腦裝 Chrome、Claude 付費帳號（[哪些方案可以用](https://code.claude.com/docs/en/claude-code-on-the-web)）、裝好 [Claude in Chrome](https://claude.com/claude-in-chrome)。沒有 GitHub 帳號沒關係，安裝時會帶你申請。

把下面這段貼給 Claude in Chrome，它會幫你裝好，並開好第一個對話。對話開好後，從下面〈啟動〉的第 3 步掃 QR 碼就好。

<details>
<summary><b>展開安裝指令</b></summary>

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

</details>

沒有 Claude in Chrome，想自己一步步設定，看[這份說明](docs/cloud.md)。

## 2. 啟動（每次使用）

裝好之後，每次只要三步：

1. 到 [claude.ai/code](https://claude.ai/code) 開新對話，環境選 `line-assistant`。
2. 傳「幫我登入 LINE」。第一次啟動要等幾分鐘。
3. 用手機 LINE 掃**電腦螢幕**上的 QR 碼（截圖掃不了），有跳出 PIN 碼就在手機輸入。

登入後直接說你要什麼，例如「幫我看有什麼新訊息」。同一個對話通常不用重掃，開新對話才要再掃一次。

## 其他說明

| 想知道 | 看這裡 |
|---|---|
| 掃 QR 碼之前，先確認程式安不安全（建議第一次做） | [安全檢查](docs/safety.md) |
| 它怎麼運作、怎麼改成自己要的做法 | [運作架構與自己調整](docs/about.md) |
| 更新到新版、登入不了怎麼辦 | [雲端使用說明](docs/cloud.md) |
| 設定、API、指令等技術細節 | [技術參考](docs/reference.md) |
