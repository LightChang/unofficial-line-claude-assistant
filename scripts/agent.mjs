#!/usr/bin/env node
// 給 Claude（或任何腳本）用的非互動介面：透過正在執行的服務查聊天室、讀訊息、發訊息、監看新訊息。
// 與網頁走同一個 /ws 與同樣的安全檢查（先 GET / 取瀏覽器 cookie），不直接碰 session.json。
// 不送已讀回報：用這個工具讀訊息，對方不會看到「已讀」。
//
//   node scripts/agent.mjs chats [關鍵字]              列出聊天室（id、種類、未讀、名稱），依最近活動排序
//   node scripts/agent.mjs history <chatId> [筆數]     讀最近的訊息（預設 20、最多 100），舊到新
//   node scripts/agent.mjs send <chatId> <文字> [--reply <messageId>]   發送文字訊息
//   node scripts/agent.mjs send <chatId> --stdin [--reply <messageId>]  文字從標準輸入讀（原樣送出，只去掉結尾一個換行）
//   node scripts/agent.mjs watch                       持續輸出別人傳來的新訊息，一則一行（Ctrl+C 結束）
//   node scripts/agent.mjs status                      LINE 是否已登入、帳號名稱、聊天室數
//   node scripts/agent.mjs login <qr.png>              QR 登入：把 QR code 存成圖片（給手機掃），有 PIN 時印出，登入完成後結束
//
// 輸出是一行一筆的 JSON，方便程式處理；錯誤印在標準錯誤，結束碼非 0。
import { request } from "node:http";
import { WebSocket } from "ws";
import QRCode from "qrcode";
import { loadConfig } from "../dist/config.js";

// The QR image is a login credential while it is valid: keep every file this script writes private.
process.umask(0o077);

const WAIT_MS = 15_000;
const WILDCARD = { "0.0.0.0": "127.0.0.1", "::": "::1" };

function fail(message) {
  console.error(`錯誤：${message}`);
  process.exit(1);
}

function authority(host, port) {
  return `${host.includes(":") ? `[${host}]` : host}:${port}`;
}

function fetchCookie(connectHost, hostHeader, port) {
  return new Promise((resolve, reject) => {
    const req = request({ host: connectHost, port, path: "/", headers: { Host: hostHeader }, timeout: WAIT_MS }, (response) => {
      response.resume();
      const cookie = response.headers["set-cookie"]?.[0]?.split(";")[0];
      if (response.statusCode === 200 && cookie) resolve(cookie);
      else reject(new Error("服務拒絕了連線，請確認 config.yaml 的 server.host 與 server.port。"));
    });
    req.on("timeout", () => req.destroy(new Error("timeout")));
    req.on("error", () => reject(new Error(`連不上服務（http://${hostHeader}）。請先執行 ./linejs.sh start。`)));
    req.end();
  });
}

/** Opens /ws and resolves once the account is signed in, with every frame so far and a way to wait for more. */
async function connect(server, { allowSignedOut = false } = {}) {
  const connectHost = WILDCARD[server.host] ?? server.host;
  const hostHeader = server.host in WILDCARD ? `localhost:${server.port}` : authority(server.host, server.port);
  const cookie = await fetchCookie(connectHost, hostHeader, server.port);
  const socket = new WebSocket(`ws://${authority(connectHost, server.port)}/ws`, { headers: { Host: hostHeader, Origin: `http://${hostHeader}`, Cookie: cookie } });
  const listeners = new Set();
  const state = { profile: undefined, channels: [], closed: false };
  socket.on("message", (data) => {
    let frame;
    try { frame = JSON.parse(data.toString()); } catch { return; }
    if (frame.type === "auth:ready") state.profile = frame.profile;
    if (frame.type === "channels") state.channels = frame.channels;
    if (frame.type === "channel") {
      const index = state.channels.findIndex((channel) => channel.channelId === frame.channel.channelId);
      if (index >= 0) state.channels[index] = frame.channel; else state.channels.push(frame.channel);
    }
    for (const listener of listeners) listener(frame);
  });
  socket.on("close", () => {
    state.closed = true;
    for (const listener of listeners) listener({ type: "__closed" });
  });
  socket.on("error", () => {});
  const until = (match, ms = WAIT_MS) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => { listeners.delete(listener); reject(new Error("等待服務回應逾時。")); }, ms);
    const listener = (frame) => {
      if (frame.type === "__closed") { clearTimeout(timer); listeners.delete(listener); reject(new Error("與服務的連線中斷。")); return; }
      if (frame.type === "error" && match.requestId && frame.requestId === match.requestId) {
        clearTimeout(timer); listeners.delete(listener); reject(new Error(`${frame.code}：${frame.message}`)); return;
      }
      if (match(frame)) { clearTimeout(timer); listeners.delete(listener); resolve(frame); }
    };
    listeners.add(listener);
  });
  // "restoring" comes first after a restart; wait for where it lands.
  const readyOrIdle = until((frame) => frame.type === "auth:ready" || (frame.type === "auth:state" && (frame.state === "idle" || frame.state === "error")), 60_000);
  await new Promise((resolve, reject) => {
    socket.once("open", resolve);
    socket.once("unexpected-response", () => reject(new Error("服務拒絕了 WebSocket 連線。")));
    socket.once("error", () => reject(new Error("連不上服務的 WebSocket。")));
  });
  const first = await readyOrIdle;
  state.signedIn = first.type === "auth:ready";
  if (!state.signedIn && !allowSignedOut) throw new Error("LINE 尚未登入。先執行 node scripts/agent.mjs login <qr.png>，把 QR code 給使用者用手機掃。");
  // Right after sign-in the list can still be empty while LINE answers; wait for a real one.
  if (state.signedIn && state.channels.length === 0) await until((frame) => frame.type === "channels" && frame.channels.length > 0, 90_000).catch(() => {});
  return {
    state,
    send: (frame) => socket.send(JSON.stringify(frame)),
    until,
    onFrame: (listener) => listeners.add(listener),
    close: () => socket.close(),
  };
}

let sequence = 0;
const requestId = () => `agent-${process.pid}-${++sequence}`;

/** One line per message: what a reader needs to understand and answer it. */
function messageLine(message, channelName, me) {
  return {
    chatId: message.channelId,
    chat: channelName,
    messageId: message.messageId,
    at: new Date(message.createdAt).toISOString(),
    from: message.senderName,
    senderId: message.senderId,
    ...(message.text !== undefined ? { text: message.text } : { type: message.contentType }),
    ...(message.replyTo ? { replyTo: message.replyTo } : {}),
    ...(message.mentions?.length ? { mentions: message.mentions.length } : {}),
    ...(me && message.mentions?.some((mention) => mention.userId === me) ? { mentionsMe: true } : {}),
    ...(message.unsent ? { unsent: true } : {}),
    ...(message.decryptFailed ? { decryptFailed: true } : {}),
  };
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

function nameOf(state, chatId) {
  return state.channels.find((channel) => channel.channelId === chatId)?.name ?? chatId;
}

function requireChat(state, chatId) {
  if (!chatId) fail("缺少 chatId（先用 chats 查）。");
  if (!state.channels.some((channel) => channel.channelId === chatId)) fail(`找不到聊天室 ${chatId}（先用 chats 查）。`);
}

const [command, ...args] = process.argv.slice(2);
if (!["chats", "history", "send", "watch", "status", "login"].includes(command)) {
  console.error("用法：node scripts/agent.mjs chats [關鍵字] | history <chatId> [筆數] | send <chatId> <文字> [--reply <messageId>] | watch | status | login <qr.png>");
  process.exit(2);
}

let config;
try { config = await loadConfig(); } catch { fail("無法讀取 config.yaml。"); }
let connection;
try { connection = await connect(config.server, { allowSignedOut: command === "status" || command === "login" }); } catch (error) { fail(error.message); }
const { state } = connection;

try {
  if (command === "status") {
    console.log(JSON.stringify({ signedIn: state.signedIn, ...(state.profile ? { name: state.profile.displayName } : {}), chats: state.channels.length }));
  } else if (command === "login") {
    const [file] = args;
    if (!file) fail("缺少 QR 圖片的輸出路徑，例如 login /tmp/line-qr.png。");
    if (state.signedIn) {
      console.log(JSON.stringify({ signedIn: true, name: state.profile?.displayName, note: "已經登入，不需要掃碼" }));
    } else {
      connection.onFrame((frame) => {
        if (frame.type === "auth:qr") {
          void QRCode.toFile(file, frame.url, { width: 480, margin: 2 }).then(() => console.log(JSON.stringify({ qr: file, note: "請用手機 LINE 掃描；約 3 分鐘內有效" })));
        }
        if (frame.type === "auth:pin") console.log(JSON.stringify({ pin: frame.code, note: "請在手機 LINE 輸入這個 PIN" }));
      });
      connection.send({ type: "auth:start" });
      const ready = await connection.until((frame) => frame.type === "auth:ready" || (frame.type === "auth:state" && frame.state === "error"), 300_000);
      if (ready.type !== "auth:ready") fail("登入失敗或逾時，請重新執行 login。");
      console.log(JSON.stringify({ signedIn: true, name: ready.profile.displayName }));
    }
  } else if (command === "chats") {
    const keyword = args.join(" ").trim().toLowerCase();
    const list = state.channels
      .filter((channel) => !keyword || channel.name.toLowerCase().includes(keyword))
      .sort((a, b) => (b.lastMessageAt ?? 0) - (a.lastMessageAt ?? 0));
    for (const channel of list) {
      console.log(JSON.stringify({
        chatId: channel.channelId, kind: channel.kind, name: channel.name,
        ...(channel.unreadCount ? { unread: channel.unreadCount } : {}),
        ...(channel.lastMessageAt ? { lastAt: new Date(channel.lastMessageAt).toISOString() } : {}),
        ...(channel.lastMessage ? { last: channel.lastMessage.text?.slice(0, 60) ?? channel.lastMessage.contentType } : {}),
      }));
    }
  } else if (command === "history") {
    const [chatId, count] = args;
    requireChat(state, chatId);
    const limit = Math.min(100, Math.max(1, Number.parseInt(count ?? "20", 10) || 20));
    const id = requestId();
    const waiting = connection.until(Object.assign((frame) => frame.type === "history" && frame.requestId === id, { requestId: id }), 60_000);
    connection.send({ type: "history:fetch", requestId: id, chatId, limit });
    const page = await waiting;
    const name = nameOf(state, chatId);
    for (const message of page.messages) console.log(JSON.stringify(messageLine(message, name, state.profile?.userId)));
  } else if (command === "send") {
    const replyIndex = args.indexOf("--reply");
    const replyTo = replyIndex >= 0 ? args[replyIndex + 1] : undefined;
    const rest = replyIndex >= 0 ? [...args.slice(0, replyIndex), ...args.slice(replyIndex + 2)] : args;
    const [chatId, ...words] = rest;
    requireChat(state, chatId);
    // --stdin keeps the text away from the shell: no expansion of $(…), backticks or quotes in a draft.
    const text = words.length === 1 && words[0] === "--stdin" ? (await readStdin()).replace(/\r?\n$/, "") : words.join(" ");
    if (!text.trim()) fail("缺少要發送的文字。");
    const id = requestId();
    const waiting = connection.until(Object.assign((frame) => frame.type === "sent" && frame.requestId === id, { requestId: id }), 30_000);
    connection.send({ type: "message:send", requestId: id, chatId, text, ...(replyTo ? { replyTo } : {}) });
    const sent = await waiting;
    console.log(JSON.stringify({ sent: true, chatId, chat: nameOf(state, chatId), messageId: sent.messageId }));
  } else if (command === "watch") {
    const me = state.profile?.userId;
    console.error(`監看中：${state.profile?.displayName ?? ""}（Ctrl+C 結束）`);
    connection.onFrame((frame) => {
      if (frame.type === "__closed") { console.error("與服務的連線中斷。"); process.exit(1); }
      if (frame.type !== "message") return;
      const { message } = frame;
      // Own messages (sent here, on the phone or by a bot) are not news.
      if (message.senderId === me) return;
      console.log(JSON.stringify(messageLine(message, nameOf(state, message.channelId), me)));
    });
    await new Promise(() => {});
  }
} catch (error) {
  fail(error.message);
} finally {
  if (command !== "watch") connection.close();
}
