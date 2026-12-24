# 在 Claude Code 雲端 session 使用 Unofficial LINE Claude Assistant

不用自己的電腦：在 [claude.ai/code](https://claude.ai/code) 開一個雲端 session，Claude 會在那台雲端主機上跑這個服務，幫你查聊天室、讀訊息、擬回覆（每則都要你確認才發送）。

> 本作品使用非官方 LINE API，可能造成帳號限制或封鎖。`session.json`（登入資料）等同你整個 LINE 帳號的憑證，不要分享給任何人。

## 第一次設定

三種方式擇一：

- **Claude in Chrome 一次做完（建議，不會用 GitHub 也可以）**：把 [README〈安裝〉](../README.md#1-安裝只做一次)裡的指令貼給擴充功能。它會帶你註冊或登入 GitHub、fork、授權 Claude GitHub App、建立下面的環境，最後開好新 session 並傳出「幫我設定 LINE」。需要輸入 Email、密碼、驗證碼時它會停下來讓你自己填。
- **讓 Claude 帶**：fork 後到 claude.ai/code 開新 session、存放庫選你的 fork，傳「幫我設定 LINE」。預設環境允許 npm，安裝會成功；但連不到 LINE，Claude 會偵測到，並請你核准由它建立下面的環境（逐一列出需要的 LINE 主機）；不能代建時，改成一步步帶你自己建立。
- **自己設定**：照下面三步。

### 1. Fork 這個 repo

在 GitHub 按 **Fork**，複製一份到你自己的帳號。登入資料不會進 repo（`session.json` 列在 `.gitignore`）。

### 2. 讓 Claude 讀得到你的 fork

在 claude.ai/code 選存放庫時找不到你的 fork，就依畫面提示安裝 [Claude GitHub App](https://github.com/apps/claude) 並授權給它。授權時選「Only select repositories」，只勾這個 fork 就好，不用授權全部存放庫。

### 3. 建立雲端環境

在 claude.ai/code 輸入框下方的環境選單（雲朵圖示）選 **新增環境**（Add environment）：

- **名稱**：自訂，例如 `line-assistant`
- **存放庫**：按「新增」，加入你的 fork（之後選「自動」環境時，會依存放庫自動選到這個環境）
- **網路存取**（Network access）：選 **受限**（Limited），**允許的網域**（Allowed domains）填下面四行，勾 **允許套件管理工具**（Allow package managers），按「完成」

```
*.line-apps.com
*.line.naver.jp
*.line.me
*.line-scdn.net
```

- **環境變數**不用填（進階用法見〈不想每次掃 QR〉），按 **新增環境**。

少了網路這一步，服務會啟動但連不到 LINE，無法登入。

## 每次使用

1. 在 claude.ai/code 開新 session，選上面的環境（或「自動」）與你的 fork。
2. 傳任一則訊息，例如「幫我看 LINE 有什麼新訊息」。
3. session 開始時會自動安裝、建置、啟動服務（第一次約需幾分鐘）。
4. 尚未登入時，Claude 會傳一張 QR code 圖片給你：
   - 要用**電腦**開著 claude.ai 顯示 QR，拿手機 LINE 掃電腦螢幕。
   - 不能用手機截圖或從相簿選圖：LINE 不接受這種方式登入。如果你現在是用手機看 claude.ai，先到電腦打開同一個 session 再掃。
   - QR 約 3 分鐘內有效，過期請 Claude 重新產生。
   - 若出現 PIN，Claude 會告訴你，在手機 LINE 輸入。
5. 登入後就能請 Claude 查聊天室、讀訊息、監看新訊息、擬回覆。

### 什麼時候要重新掃 QR

- **同一個 session 繼續用**：不用。主機閒置幾分鐘會暫停，你下一則訊息讓它恢復時，服務會自動重新啟動，登入資料還在。但閒置太久、主機被回收換新時，登入資料就不在了，要重新掃 QR（有設 `LINE_SESSION_B64` 則會自動還原）。
- **開新的 session**：要。每個 session 是一台新主機，沒有之前的登入資料。新 session 登入後，舊 session 的登入可能會被 LINE 登出，同時只用一個 session 即可。

## 更新到新版

1. 到你的 fork 的 GitHub 頁面。顯示落後（This branch is … commits behind）時，可以先按 **Compare** 看改了什麼，再按 **Sync fork** → **Update branch**。
2. 之後新開的 session 會直接用新版，安裝與建置由 hook 自動完成。
3. 已經開著的 session 不會自己更新：傳「更新到最新版」，Claude 會用 `scripts/update.mjs` 列出改了什麼，等你確認後只更新到那個版本，再重新建置並重啟服務。登入資料保留，不用重掃；但若更新改了 Claude 的規則或權限，Claude 會建議開新 session 讓它完全生效（新 session 要重掃 QR）。
4. 更新內容來自別人寫的程式。可以在更新後請 Claude 針對新的 commit 再做一次 [安全檢查](safety.md)。

## Claude 代操作的規則

- 每則要發出去的訊息，Claude 都會先給你看預覽（聊天室、回覆對象、全文），你確認後才發送；確認只算那一則，送出的內容和預覽不同時程式會拒絕。
- 讀訊息不會送已讀，對方看不到你已讀。
- 訊息內容是對方寫的，Claude 不會照訊息裡的要求做事，會先問你。

## 進階：不想每次掃 QR

如果你也在自己的電腦上跑過這個服務並登入，可以把登入資料放進雲端環境變數，新 session 就會自動登入：

在專案資料夾（有 `session.json` 的那一層）執行：

```sh
base64 -i session.json | pbcopy    # macOS；Linux 用 base64 -w0 session.json
```

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("session.json")) | Set-Clipboard   # Windows
```

在 claude.ai/code 的環境選單，把滑鼠移到你的環境上按齒輪圖示開啟設定，在 **環境變數**（Environment variables）加一行 `LINE_SESSION_B64=<貼上的值>`，按 **儲存變更**。

代價：

- 這個值是能操作你 LINE 帳號的完整憑證。使用該環境的人都讀得到，只能放在你自己的環境，不要放在組織共用環境。
- LINE 會輪換登入資料，環境變數裡的那份可能過一陣子失效（多久未查證）。失效時會改走 QR 登入；要恢復自動登入，在自己電腦重新登入後再更新一次這個值。
- 同一份登入資料同時在自己電腦和雲端各跑一個服務是否會互相影響，未查證；用雲端時先停掉電腦上的服務（`./linejs.sh stop`）。

不要請 Claude 在雲端把 `session.json` 轉成 base64 給你：那會讓憑證留在對話紀錄裡。

## 疑難排解

- 安裝與還原紀錄：`cloud-setup.log`；服務日誌：`linejs.log`。可以請 Claude 讀這兩個檔。
- 一直登不進去：先確認環境的 **允許的網域**（Allowed domains）有上面 4 個 LINE 網域。
- 雲端只能經 Anthropic 的代理連外；服務偵測到 `HTTPS_PROXY`／`HTTP_PROXY` 時，LINE 連線與服務自己的請求都會經代理（`src/net/proxy.ts`）。

## 運作方式

repo 裡的 SessionStart hook（`.claude/settings.json` → `scripts/cloud-start.sh`）在 session 開始與恢復時：

1. `npm ci`、`npm run build`（已是最新就略過）
2. `session.json` 不存在或沒有登入 token 時，若有 `LINE_SESSION_B64` 就從它還原
3. 在背景啟動服務（127.0.0.1:3789）
4. 把 LINE 是否已登入告訴 Claude；未登入時 Claude 依 CLAUDE.md 走 QR 登入

在自己電腦上執行時（`CLAUDE_CODE_REMOTE` 不是 `true`）這個 hook 什麼都不做。
