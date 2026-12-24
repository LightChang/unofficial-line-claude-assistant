#!/usr/bin/env node
// 把這份程式碼更新到 fork 上的最新版（給 Claude 在已開的 session 裡用，本機也能用）。分兩步，中間由使用者確認：
//
//   node scripts/update.mjs check          抓 fork 的新 commit，列出改了哪些檔、哪些會改變 Claude 的規則／權限／執行的程式
//   node scripts/update.mjs apply <commit> 只快轉到使用者確認過的那個 commit；雲端 session 接著重跑 SessionStart hook
//                                          重新安裝、建置、啟動服務（登入資料保留）
//
// 輸出是一行 JSON；錯誤印在標準錯誤，結束碼非 0。只做快轉合併：不 reset、不 rebase、不 push。

import { execFileSync, spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

/** Paths whose changes alter Claude's instructions or permissions, what runs at session start, or what gets installed. */
const SENSITIVE = [".claude/", ".mcp.json", "CLAUDE.md", "CLAUDE.local.md", "AGENTS.md", "scripts/", "web/vite.config.mjs", "linejs.sh", "linejs.ps1", ".gitignore", ".npmrc", "package.json", "package-lock.json"];
/** Code the service runs while signed in to LINE: not "sensitive" in the sense above, but it can read the login and talk to the network. */
const RUNS_WITH_LOGIN = ["src/", "web/", "tsconfig.json", "tsconfig.web.json", "config.example.yaml"]; // the example becomes config.yaml in every new cloud session
/** Paths whose changes reach Claude fully only in a new session (loaded once when the session starts). */
const SESSION_LOADED = [".claude/", ".mcp.json", "CLAUDE.md", "CLAUDE.local.md", "AGENTS.md"];
/** Claude reads these wherever they are (a folder's CLAUDE.md when it works there, .claude/ settings in any folder). */
const ANYWHERE = new Set([".claude/", "CLAUDE.md", "CLAUDE.local.md", "AGENTS.md"]);

const matches = (path, list) => list.some((entry) => {
  if (ANYWHERE.has(entry)) return entry.endsWith("/") ? `/${path}`.includes(`/${entry}`) : path.split("/").pop() === entry;
  return entry.endsWith("/") ? path.startsWith(entry) : path === entry;
});

function fail(message) {
  console.error(`錯誤：${message}`);
  process.exit(1);
}

function git(...args) {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  } catch (error) {
    fail(`git ${args[0]} 失敗：${String(error.stderr || error.message).trim()}`);
  }
}

function defaultBranch() {
  const out = git("ls-remote", "--symref", "origin", "HEAD");
  return /^ref: refs\/heads\/(\S+)\s+HEAD/m.exec(out)?.[1] ?? "main";
}

function requireClean() {
  const dirty = git("status", "--porcelain");
  if (dirty) fail(`有未提交的變更，先問使用者怎麼處理，不要覆蓋：\n${dirty}`);
}

function changedFiles(from, to) {
  return git("diff", "--name-only", "--no-renames", `${from}..${to}`).split("\n").filter(Boolean);
}

const [command, target] = process.argv.slice(2);

if (command === "check") {
  requireClean();
  const branch = defaultBranch();
  // A shallow clone lacks the history that tells a fast-forward apart from a diverged branch.
  if (git("rev-parse", "--is-shallow-repository") === "true") git("fetch", "--quiet", "--unshallow", "origin", branch);
  git("fetch", "--quiet", "origin", branch);
  const remote = git("rev-parse", "FETCH_HEAD");
  const head = git("rev-parse", "HEAD");
  const commits = git("log", "--format=%h %s", `${head}..${remote}`).split("\n").filter(Boolean);
  if (commits.length === 0) {
    console.log(JSON.stringify({ upToDate: true, branch, head: head.slice(0, 7), note: "已是 fork 上的最新版；若 GitHub 的 fork 頁面顯示落後（behind），請使用者按 Sync fork → Update branch 後再檢查一次" }));
    process.exit(0);
  }
  const fastForward = spawnSync("git", ["merge-base", "--is-ancestor", head, remote]).status === 0;
  const files = changedFiles(head, remote);
  console.log(JSON.stringify({
    upToDate: false,
    branch,
    commit: remote.slice(0, 12),
    fastForward,
    commits,
    files: files.map((path) => ({ path, ...(matches(path, SENSITIVE) ? { sensitive: true } : matches(path, RUNS_WITH_LOGIN) ? { runsWithLogin: true } : {}) })),
    note: fastForward
      ? `把 commits 與標了 sensitive 的檔案用一般人聽得懂的話告訴使用者；標了 runsWithLogin 的是登入狀態下執行的服務程式，有的話建議更新後做一次 docs/safety.md〈安全檢查〉；使用者確認後才執行 node scripts/update.mjs apply ${remote.slice(0, 12)}`
      : "無法快轉（這個 session 有 fork 上沒有的 commit）：告訴使用者，不要 reset、rebase 或 force",
  }));
} else if (command === "apply") {
  if (!target || !/^[0-9a-f]{7,40}$/.test(target)) fail("用法：node scripts/update.mjs apply <check 給的 commit>");
  requireClean();
  const commit = git("rev-parse", "--verify", `${target}^{commit}`);
  const head = git("rev-parse", "HEAD");
  if (spawnSync("git", ["merge-base", "--is-ancestor", head, commit]).status !== 0) fail("無法快轉到這個 commit；先重新執行 check。");
  const files = changedFiles(head, commit);
  git("merge", "--ff-only", "--quiet", commit);
  const result = {
    updated: true,
    from: head.slice(0, 7),
    to: commit.slice(0, 7),
    ...(files.some((path) => matches(path, SESSION_LOADED))
      ? { newSessionAdvised: true, note: "這次改了 Claude 的規則或權限：重讀 CLAUDE.md 照新規則做；舊版要開新 session 才會完全換掉（新 session 要重掃 QR），由使用者決定" }
      : {}),
  };
  if (process.env.CLAUDE_CODE_REMOTE === "true") {
    // The running service still holds the old build; stop it so the hook reinstalls, rebuilds and starts the new one.
    const stopped = spawnSync(process.execPath, ["scripts/service.mjs", "stop"], { stdio: "ignore" });
    if (stopped.status !== 0) {
      // The hook would see it still running and skip the rebuild: the old version would keep running under a "success".
      console.log(JSON.stringify({ ...result, restarted: false, note: "程式碼已更新，但舊服務停不下來，仍在跑舊版。告訴使用者：開新 session 會直接用新版（要重掃 QR）" }));
      process.exit(1);
    }
    const hook = spawnSync("sh", ["scripts/cloud-start.sh"], { encoding: "utf8" });
    result.hook = (hook.stdout || "").split("\n").filter(Boolean); // ends with the LINE sign-in state
  } else {
    result.restart = "本機：服務在執行的話，用 ./linejs.sh restart 換成新版";
  }
  console.log(JSON.stringify(result));
} else {
  console.error("用法：node scripts/update.mjs check | apply <commit>");
  process.exit(2);
}
