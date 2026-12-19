import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { DAY_MS, formatReport, MAX_LINE_BYTES, parseDays, scanSessions } from "./report.ts";

const now = Date.parse("2026-03-15T12:00:00Z");
const at = (days) => new Date(now - days * DAY_MS).toISOString();
const privateText = "/private/secret-file\u001b[31m🫖";
const usage = (input, total) => ({ input, output: 4, cacheRead: 7, cacheWrite: 2, cost: { total } });
const record = (id, days, message) => ({ type: "message", id, timestamp: at(days), message });
const assistant = (id, days, u, stopReason = "stop") => record(id, days, {
  role: "assistant", model: "private-model-id", content: [{ type: "text", text: privateText }], usage: u, stopReason,
});
const jsonl = (...rows) => rows.map((row) => JSON.stringify(row)).join("\n");

async function directory(t) {
  const dir = await mkdtemp(join(tmpdir(), "pi-efficiency-test-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

test("bounded integer days and no argument echo", () => {
  assert.equal(parseDays(""), 7);
  assert.equal(parseDays(" 1 "), 1);
  assert.equal(parseDays("30"), 30);
  for (const bad of ["31", "0", "-1", "+1", "1.5", "1e1", "01", "7 8", "--days=7", privateText]) {
    assert.equal(parseDays(bad), undefined);
  }
});

test("compares half-open windows and separates principal usage from child aggregate mirrors", async (t) => {
  const root = await directory(t);
  const copy = join(root, "hidden-project");
  await mkdir(copy);
  const reused = assistant("private-entry-id", 7, usage(10, 0), "error");
  const tool = record("tool", 3, {
    role: "toolResult", toolName: "subagent", toolCallId: "private-tool-id", isError: false,
    usage: usage(999, 999), content: [{ type: "text", text: privateText }, { type: "image", data: "omitted" }],
    details: { usage: usage(999, 999), results: [
      { agent: "worker", model: "private-model-id", status: "failed", totalDurationMs: 2000, usage: usage(20, 0.125) },
      { agent: "worker", status: "complete", usage: usage(30) },
      { agent: "other-private-id", status: "blocked", totalDurationMs: 0, usage: { input: 5 } },
    ] },
  });
  const compact = { type: "compaction", id: "compact", timestamp: at(1), summary: privateText, usage: usage(2, 0.01) };
  const original = join(root, "source.jsonl");
  const source = jsonl({ type: "session", id: "private-session-id" }, reused, tool, compact,
    record("no-child", 1, { role: "toolResult", toolName: "subagent", isError: true, details: { results: [] } }),
    assistant("previous", 14, usage(17)), assistant("just-previous", 7.01, usage(3)),
    assistant("old", 14.01, usage(900)), assistant("now", 0, usage(900)), assistant("future", -1, usage(900)),
    { ...assistant(undefined, 2, { output: 2 }, "pending"), timestamp: null, message: {
      ...assistant(undefined, 2, { output: 2 }, "pending").message, timestamp: now - 2 * DAY_MS,
    } });
  await writeFile(original, source);
  await writeFile(join(copy, "clone.jsonl"), jsonl(...[reused, tool, compact].map((e) => ({ ...e, parentId: "different" }))));
  const r = await scanSessions(root, 7, now);
  assert.equal(await readFile(original, "utf8"), source);
  assert.equal(r.files, 2);
  assert.equal(r.duplicates, 3);
  assert.equal(r.noId, 1);
  assert.equal(r.recent.assistant.responses, 2);
  assert.equal(r.recent.assistant.failed, 1);
  assert.equal(r.recent.assistant.known, 1);
  assert.equal(r.recent.compactions, 1);
  assert.equal(r.recent.tools.failed, 1);
  assert.equal(r.recent.tools.results, 2);
  assert.equal(r.recent.tools.bytes, Buffer.byteLength(privateText));
  assert.equal(r.recent.child.runs, 3);
  assert.equal(r.recent.child.unattributedResults, 1);
  assert.equal(r.recent.child.failed, 1);
  assert.equal(r.recent.child.other, 1);
  assert.deepEqual(r.recent.principalUsage.tokens.map((x) => x.sum), [12, 10, 14, 4]);
  assert.equal(r.recent.principalUsage.costSamples, 2);
  assert.deepEqual(r.recent.child.usage.tokens.map((x) => x.sum), [55, 8, 14, 4]);
  assert.equal(r.recent.child.usage.cost, 0.125);
  assert.equal(r.recent.child.usage.costSamples, 1);
  const worker = r.recent.roles.find((x) => x.name === "worker");
  assert.equal(worker.durationMs, 2000);
  assert.equal(worker.timed, 1);
  assert.equal(r.previous.assistant.responses, 2);
  assert.equal(r.previous.principalUsage.tokens[0].sum, 20);
  const output = formatReport(r);
  assert.match(output, /worker: 2 · failed\/timeout 1\/2 \(50\.0%\) · 0 other incomplete · 2\.00s avg \(1\/2\)/);
  assert.match(output, /reported \$0\.1250 \(1\/3\)/);
  assert.match(output, /cost n\/a/);
  assert.doesNotMatch(output, /private|hidden-project|\u001b|999/);
});

test("uses fixed tool-volume buckets and nests worker profiles without inflating totals", async (t) => {
  const root = await directory(t);
  const tool = (id, days, toolName, content, results) => record(id, days, {
    role: "toolResult", toolName, content, details: { results },
  });
  const text = (value) => [{ type: "text", text: value }];
  const fast = { agent: "worker", workerProfile: "fast", status: "timed_out", totalDurationMs: 2000, usage: usage(3, 0.1) };
  const historical = { agent: "worker", status: "complete", usage: { input: 13 } };
  await writeFile(join(root, "profiles.jsonl"), jsonl(
    tool("mode", 1, "codemode", text("é")),
    tool("shell", 1, "bash", [...text("a"), ...text("bc")]),
    tool("read", 1, "read", [{ type: "image", data: privateText }]),
    tool("search", 1, "codex-research", text("tea")),
    tool("custom", 1, `private-tool-${privateText}`, text("🫖"), [fast]),
    tool("missing-name", 1, undefined),
    tool("workers", 1, "subagent", text("done"), [
      fast,
      { agent: "worker", workerProfile: "standard", status: "complete", totalDurationMs: 4000, usage: usage(5, 0.2) },
      { ...historical, workerProfile: `private-profile-${privateText}` },
      { agent: "scout", workerProfile: "fast", status: "failed", totalDurationMs: 9000, usage: usage(17, 0.5) },
    ]),
    tool("older", 8, "subagent", undefined, [historical]),
  ));
  const r = await scanSessions(root, 7, now);
  assert.deepEqual(r.recent.toolBuckets.map(({ name, results, bytes }) => [name, results, bytes]), [
    ["codemode", 1, 2], ["bash", 1, 3], ["read", 1, 0], ["codex-research", 1, 3], ["subagent", 1, 4], ["other", 2, 4],
  ]);
  assert.equal(r.recent.tools.results, 7);
  assert.equal(r.recent.tools.bytes, 16);
  assert.equal(r.recent.child.runs, 4);
  assert.equal(r.recent.child.failed, 2);
  assert.equal(r.recent.child.usage.tokens[0].sum, 38);
  assert.equal(r.recent.roles.find((x) => x.name === "worker").usage.tokens[0].sum, 21);
  assert.deepEqual(r.recent.workerProfiles.map((p) => [p.name, p.runs, p.failed, p.durationMs, p.usage.tokens[0].sum]), [
    ["fast", 1, 1, 2000, 3], ["standard", 1, 0, 4000, 5], ["unknown", 1, 0, 0, 13],
  ]);
  const [recent, previous] = formatReport(r).split("\nPrevious:");
  assert.match(recent, /By tool \(results\/text B\): codemode 1\/2 · bash 1\/3 · read 1\/0 · codex-research 1\/3 · subagent 1\/4 · other 2\/4/);
  assert.match(recent, /fast: 1 · failed\/timeout 1\/1 \(100\.0%\) · 0 other incomplete · 2\.00s avg \(1\/1\)\n +i\/o\/cr\/cw 3 \/ 4 \/ 7 \/ 2 · reported \$0\.1000/);
  assert.match(recent, /standard: 1 · failed\/timeout 0\/1 \(0\.0%\) · 0 other incomplete · 4\.00s avg \(1\/1\)\n +i\/o\/cr\/cw 5 /);
  for (const section of [recent, previous]) {
    assert.match(section, /unknown \(untagged\/unrecognized\): 1 · failed\/timeout 0\/1 \(0\.0%\) · 0 other incomplete · duration n\/a/);
    assert.doesNotMatch(section, /private|\u001b|🫖/);
  }
  assert.match(previous, /subagent 1\/0 · other 0\/0/);
});

test("skips oversized and corrupt lines, recovers at next line, ignores symlinks", async (t) => {
  const root = await directory(t);
  const outside = await directory(t);
  await writeFile(join(outside, "external.jsonl"), jsonl(assistant("outside", 1, usage(99))));
  await symlink(outside, join(root, "linked-dir"));
  await symlink(join(outside, "external.jsonl"), join(root, "linked-file.jsonl"));
  await writeFile(join(root, "readme.txt"), jsonl(assistant("text-file", 1, usage(99))));
  const undated = { ...assistant("undated", 1, usage(99)), timestamp: "invalid" };
  // Pad across stream chunks and keep the final valid line without a newline.
  await writeFile(join(root, "fixture.jsonl"), `\r\n{bad\r\n${"a".repeat(MAX_LINE_BYTES + 1)}\n${jsonl(undated, assistant("ok", 1, usage(2, 0)))}\r`);
  const r = await scanSessions(root, 1, now);
  assert.equal(r.files, 1);
  assert.equal(r.malformed, 1);
  assert.equal(r.oversized, 1);
  assert.equal(r.undated, 1);
  assert.equal(r.recent.principalUsage.tokens[0].sum, 2);
  assert.match(formatReport(r), /reported \$0\.0000 \(1\/1\)/);
});

test("missing root reports absent evidence rather than all-zero cost", async (t) => {
  const r = await scanSessions(join(await directory(t), "missing"), 1, now);
  assert.equal(r.rootMissing, true);
  assert.equal(r.files, 0);
  assert.match(formatReport(r), /no session directory/);
  assert.doesNotMatch(formatReport(r), /\$0/);
});
