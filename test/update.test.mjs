// scripts/update.mjs on throwaway git repositories: a "fork" (bare origin) and the session's clone of it.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cp, mkdir, mkdtemp, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const repo = resolve(import.meta.dirname, "..");
const env = { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.invalid", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.invalid", CLAUDE_CODE_REMOTE: "" };
const git = (cwd, ...args) => execFileSync("git", args, { cwd, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

/** origin.git, `upstream` (where new versions are made and pushed) and `session` (the clone being updated). */
async function repos(t) {
  const root = await mkdtemp(join(tmpdir(), "update-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const origin = join(root, "origin.git");
  const upstream = join(root, "upstream");
  const session = join(root, "session");
  git(root, "init", "-q", "--bare", "-b", "main", origin);
  git(root, "clone", "-q", origin, upstream);
  await mkdir(join(upstream, "scripts"), { recursive: true });
  await mkdir(join(upstream, ".claude"), { recursive: true });
  await mkdir(join(upstream, "src"), { recursive: true });
  await cp(join(repo, "scripts/update.mjs"), join(upstream, "scripts/update.mjs"));
  await writeFile(join(upstream, "CLAUDE.md"), "rules\n");
  await writeFile(join(upstream, ".claude/settings.json"), "{}\n");
  await writeFile(join(upstream, "src/main.ts"), "// v1\n");
  await writeFile(join(upstream, "README.md"), "v1\n");
  git(upstream, "add", "-A");
  git(upstream, "commit", "-qm", "v1");
  git(upstream, "push", "-q", "origin", "HEAD:main");
  git(root, "clone", "-q", origin, session);
  return { upstream, session };
}

async function publish(upstream, change, message) {
  await change();
  git(upstream, "add", "-A");
  git(upstream, "commit", "-qm", message);
  git(upstream, "push", "-q", "origin", "HEAD:main");
}

function update(session, ...args) {
  const result = spawnSync(process.execPath, [join(session, "scripts/update.mjs"), ...args], { cwd: session, env, encoding: "utf8" });
  return { code: result.status, stderr: result.stderr, out: result.stdout.trim() ? JSON.parse(result.stdout.trim()) : undefined };
}

test("update check: already up to date", async (t) => {
  const { session } = await repos(t);
  const result = update(session, "check");
  assert.equal(result.code, 0, result.stderr);
  assert.equal(result.out.upToDate, true);
});

test("update check: lists commits and flags what changes Claude's rules, permissions or the code that runs signed in", async (t) => {
  const { upstream, session } = await repos(t);
  await publish(upstream, async () => {
    await writeFile(join(upstream, "CLAUDE.md"), "new rules\n");
    await writeFile(join(upstream, "src/main.ts"), "// v2\n");
    await writeFile(join(upstream, "README.md"), "v2\n");
    await writeFile(join(upstream, "config.example.yaml"), "server: {}\n");
    await writeFile(join(upstream, ".gitignore"), "dist\n");
    await writeFile(join(upstream, "tsconfig.json"), "{}\n");
    // A rename must not hide that the permission rules went away.
    await rename(join(upstream, ".claude/settings.json"), join(upstream, "harmless.json"));
  }, "v2");
  const result = update(session, "check");
  assert.equal(result.code, 0, result.stderr);
  assert.equal(result.out.upToDate, false);
  assert.equal(result.out.fastForward, true);
  assert.deepEqual(result.out.commits.map((line) => line.replace(/^\w+ /, "")), ["v2"]);
  const flags = Object.fromEntries(result.out.files.map(({ path, ...rest }) => [path, rest]));
  assert.deepEqual(flags["CLAUDE.md"], { sensitive: true });
  assert.deepEqual(flags[".claude/settings.json"], { sensitive: true });
  assert.deepEqual(flags["src/main.ts"], { runsWithLogin: true });
  assert.deepEqual(flags["README.md"], {});
  assert.deepEqual(flags["config.example.yaml"], { runsWithLogin: true });
  assert.deepEqual(flags[".gitignore"], { sensitive: true });
  assert.deepEqual(flags["tsconfig.json"], { runsWithLogin: true });
  assert.ok("harmless.json" in flags);
});

test("update apply: moves only to the confirmed commit and says when a new session is needed", async (t) => {
  const { upstream, session } = await repos(t);
  await publish(upstream, () => writeFile(join(upstream, "CLAUDE.md"), "new rules\n"), "v2");
  const { out: checked } = update(session, "check");
  // Something newer lands after the user confirmed: apply must not take it.
  await publish(upstream, () => writeFile(join(upstream, "README.md"), "v3\n"), "v3");
  git(session, "fetch", "-q", "origin");

  const applied = update(session, "apply", checked.commit);
  assert.equal(applied.code, 0, applied.stderr);
  assert.equal(applied.out.updated, true);
  assert.equal(applied.out.newSessionAdvised, true);
  assert.equal(git(session, "rev-parse", "HEAD").slice(0, 12), checked.commit);
  assert.equal(git(session, "log", "-1", "--format=%s"), "v2");
});

test("update: refuses uncommitted changes, bad commits and anything but a fast-forward", async (t) => {
  const { upstream, session } = await repos(t);
  await publish(upstream, () => writeFile(join(upstream, "README.md"), "v2\n"), "v2");

  await writeFile(join(session, "README.md"), "local edit\n");
  const dirty = update(session, "check");
  assert.equal(dirty.code, 1);
  assert.match(dirty.stderr, /未提交的變更/);
  git(session, "checkout", "--", "README.md");

  assert.equal(update(session, "apply", "not-a-commit").code, 1);
  assert.equal(update(session, "apply").code, 1);

  await writeFile(join(session, "local.txt"), "x\n");
  git(session, "add", "-A");
  git(session, "commit", "-qm", "local");
  const diverged = update(session, "check");
  assert.equal(diverged.code, 0, diverged.stderr);
  assert.equal(diverged.out.fastForward, false);
  const before = git(session, "rev-parse", "HEAD");
  assert.equal(update(session, "apply", diverged.out.commit).code, 1);
  assert.equal(git(session, "rev-parse", "HEAD"), before, "nothing was reset or rebased");
});
