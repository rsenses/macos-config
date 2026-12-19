import { constants } from "node:fs";
import { lstat, open, opendir } from "node:fs/promises";
import { join } from "node:path";

export const DAY_MS = 86_400_000;
export const MAX_DAYS = 30;
export const MAX_LINE_BYTES = 8 * 1024 * 1024;
const TOKEN_FIELDS = ["input", "output", "cacheRead", "cacheWrite"] as const;
// Never render names obtained from logs. Unknown values go into fixed buckets.
const TOOL_BUCKETS = ["codemode", "bash", "read", "codex-research", "subagent", "other"] as const;
const CHILD_ROLES = ["planner", "worker", "scout", "researcher", "plan-reviewer", "code-reviewer", "other"] as const;
const WORKER_PROFILES = ["fast", "standard", "unknown"] as const;
const CHILD_OUTCOMES = ["complete", "failed", "timed_out", "partial", "blocked", "cancelled"];

type Obj = Record<string, unknown>;
const obj = (value: unknown): Obj | undefined =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as Obj : undefined;
const count = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0;

function usageTotals() {
  return { records: 0, tokens: TOKEN_FIELDS.map(() => ({ sum: 0, samples: 0 })), cost: 0, costSamples: 0 };
}
function addUsage(totals: ReturnType<typeof usageTotals>, value: unknown) {
  totals.records++;
  const usage = obj(value);
  TOKEN_FIELDS.forEach((field, i) => {
    const n = usage?.[field];
    if (count(n)) {
      totals.tokens[i].sum += n;
      totals.tokens[i].samples++;
    }
  });
  const cost = obj(usage?.cost)?.total;
  if (typeof cost === "number" && Number.isFinite(cost) && cost >= 0) {
    totals.cost += cost;
    totals.costSamples++;
  }
}
function outcomes() {
  return { known: 0, failed: 0, other: 0 };
}
function childTotals() {
  return { runs: 0, usage: usageTotals(), ...outcomes() };
}
function timedChildTotals() {
  return { ...childTotals(), durationMs: 0, timed: 0 };
}
function period() {
  return {
    assistant: { responses: 0, ...outcomes() }, principalUsage: usageTotals(), compactions: 0,
    tools: { results: 0, bytes: 0, textSamples: 0, ...outcomes() },
    toolBuckets: TOOL_BUCKETS.map((name) => ({ name, results: 0, bytes: 0 })),
    child: { ...childTotals(), unattributedResults: 0 },
    roles: CHILD_ROLES.map((name) => ({ name, ...timedChildTotals() })),
    workerProfiles: WORKER_PROFILES.map((name) => ({ name, ...timedChildTotals() })),
  };
}

export function parseDays(args: string): number | undefined {
  const value = args.trim();
  if (!value) return 7;
  if (!/^[1-9][0-9]?$/.test(value) || Number(value) > MAX_DAYS) return undefined;
  return Number(value);
}

// Keep at most one bounded record, even on corrupt files without line breaks.
async function* lines(chunks: AsyncIterable<Buffer>): AsyncGenerator<Buffer | null> {
  let parts: Buffer[] = [];
  let size = 0;
  let skipped = false;
  for await (const chunk of chunks) {
    for (let start = 0; start < chunk.length;) {
      const end = chunk.indexOf(10, start);
      const part = chunk.subarray(start, end === -1 ? chunk.length : end);
      if (!skipped) {
        size += part.length;
        if (size > MAX_LINE_BYTES) {
          skipped = true;
          parts = [];
        } else if (part.length) {
          parts.push(part);
        }
      }
      if (end === -1) break;
      yield skipped ? null : parts.length === 1 ? parts[0] : Buffer.concat(parts, size);
      parts = [];
      size = 0;
      skipped = false;
      start = end + 1;
    }
  }
  if (skipped || size) yield skipped ? null : parts.length === 1 ? parts[0] : Buffer.concat(parts, size);
}

function timestamp(entry: Obj, message?: Obj) {
  const t = typeof entry.timestamp === "string" ? Date.parse(entry.timestamp) : entry.timestamp;
  return count(t) ? t : count(message?.timestamp) ? message.timestamp : undefined;
}

function addChild(group: ReturnType<typeof childTotals>, result: Obj) {
  group.runs++;
  addUsage(group.usage, result.usage);
  if (CHILD_OUTCOMES.some((status) => status === result.status)) {
    group.known++;
    if (result.status === "failed" || result.status === "timed_out") group.failed++;
    else if (result.status !== "complete") group.other++;
  }
}
function addTimedChild(group: ReturnType<typeof timedChildTotals>, result: Obj) {
  addChild(group, result);
  if (count(result.totalDurationMs)) {
    group.timed++;
    group.durationMs += result.totalDurationMs;
  }
}

function addTool(p: ReturnType<typeof period>, message: Obj) {
  p.tools.results++;
  if (typeof message.isError === "boolean") {
    p.tools.known++;
    if (message.isError) p.tools.failed++;
  }
  const bucket = p.toolBuckets.find((b) => b.name === message.toolName) ?? p.toolBuckets[p.toolBuckets.length - 1];
  bucket.results++;
  let bytes = 0;
  if (Array.isArray(message.content)) {
    p.tools.textSamples++;
    for (const block of message.content) {
      if (block?.type === "text" && typeof block.text === "string") bytes += Buffer.byteLength(block.text);
    }
  }
  p.tools.bytes += bytes;
  bucket.bytes += bytes;
  if (bucket.name !== "subagent") return;
  const results = obj(message.details)?.results;
  if (!Array.isArray(results) || !results.length || results.some((result) => !obj(result))) {
    p.child.unattributedResults++;
  }
  if (!Array.isArray(results)) return;
  for (const value of results) {
    const result = obj(value);
    if (!result) continue;
    const role = p.roles.find((r) => r.name === result.agent) ?? p.roles[p.roles.length - 1];
    addChild(p.child, result);
    addTimedChild(role, result);
    if (role.name === "worker") {
      const profile = p.workerProfiles.find((g) => g.name === result.workerProfile) ?? p.workerProfiles[p.workerProfiles.length - 1];
      addTimedChild(profile, result);
    }
  }
}

export async function scanSessions(root: string, days: number, now = Date.now()) {
  if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS) throw new RangeError("Invalid period");
  const span = days * DAY_MS;
  const report = {
    days, now, recent: period(), previous: period(), files: 0, unreadable: 0, rootMissing: false,
    malformed: 0, oversized: 0, undated: 0, duplicates: 0, noId: 0,
  };
  const seen = new Set<string>();

  function record(raw: Buffer | null) {
    if (!raw) { report.oversized++; return; }
    const text = raw.toString("utf8");
    if (!text.trim()) return;
    let entry: Obj | undefined;
    try { entry = obj(JSON.parse(text)); } catch { /* counted below */ }
    if (!entry || typeof entry.type !== "string") { report.malformed++; return; }
    const message = entry.type === "message" ? obj(entry.message) : undefined;
    if (entry.type === "message" && !message) { report.malformed++; return; }
    const kind = message?.role === "assistant" || message?.role === "toolResult" ? message.role
      : entry.type === "compaction" ? "compaction" : undefined;
    if (!kind) return;
    const t = timestamp(entry, message);
    if (t === undefined) { report.undated++; return; }
    if (t < now - 2 * span || t >= now) return;
    if (typeof entry.id === "string" && entry.id.length > 0 && entry.id.length <= 128) {
      // Fork/clone copies preserve entry IDs and timestamps, but may rechain parent IDs.
      const key = `${kind}:${t}:${entry.id}`;
      if (seen.has(key)) { report.duplicates++; return; }
      seen.add(key);
    } else {
      report.noId++;
    }
    const p = t >= now - span ? report.recent : report.previous;
    if (kind === "compaction") {
      p.compactions++;
      if (entry.usage !== undefined) addUsage(p.principalUsage, entry.usage);
    } else if (kind === "assistant" && message) {
      p.assistant.responses++;
      addUsage(p.principalUsage, message.usage);
      const reason = message.stopReason;
      if (reason === "error" || reason === "aborted") {
        p.assistant.known++;
        p.assistant.failed++;
      } else if (reason === "stop" || reason === "length" || reason === "toolUse") {
        p.assistant.known++;
      }
    } else if (kind === "toolResult" && message) {
      addTool(p, message);
    }
  }

  async function visit(dir: string, depth: number) {
    try {
      for await (const item of await opendir(dir)) {
        const path = join(dir, item.name);
        if (item.isDirectory()) {
          if (depth < 16) await visit(path, depth + 1);
          else report.unreadable++;
        } else if (item.isFile() && item.name.endsWith(".jsonl")) {
          try {
            // No writes; do not follow a symlink substituted for a file or hang on a FIFO.
            const fd = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
            try {
              const stat = await fd.stat();
              if (!stat.isFile()) { report.unreadable++; continue; }
              report.files++;
              // Limit the stream to the initial size of this append-only file.
              if (stat.size > 0) {
                for await (const line of lines(fd.createReadStream({ end: stat.size - 1, autoClose: false }))) record(line);
              }
            } finally {
              await fd.close();
            }
          } catch {
            report.unreadable++;
          }
        }
      }
    } catch (error) {
      if (depth === 0 && (error as NodeJS.ErrnoException).code === "ENOENT") report.rootMissing = true;
      else report.unreadable++;
    }
  }
  try {
    // Do not traverse symlinked directories.
    if ((await lstat(root)).isDirectory()) await visit(root, 0);
    else report.unreadable++;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") report.rootMissing = true;
    else report.unreadable++;
  }
  return report;
}

const fmt = (n: number) => n.toLocaleString("en-US");
const failure = (o: ReturnType<typeof outcomes>) => o.known
  ? `${fmt(o.failed)}/${fmt(o.known)} (${(100 * o.failed / o.known).toFixed(1)}%)` : "n/a";
function metrics(u: ReturnType<typeof usageTotals>) {
  if (!u.records) return "no usage records";
  const x = u.tokens.map(({ sum, samples }) => !samples ? "n/a" :
    fmt(sum) + (samples < u.records ? ` (${fmt(samples)}/${fmt(u.records)})` : ""));
  return `i/o/cr/cw ${x.join(" / ")}` + (u.costSamples
    ? ` · reported $${u.cost.toFixed(4)} (${fmt(u.costSamples)}/${fmt(u.records)})` : " · cost n/a");
}

function formatChild(label: string, group: ReturnType<typeof timedChildTotals>, indent: string) {
  const duration = group.timed ? `${(group.durationMs / group.timed / 1000).toFixed(2)}s avg (${fmt(group.timed)}/${fmt(group.runs)})` : "duration n/a";
  return [`${indent}${label}: ${fmt(group.runs)} · failed/timeout ${failure(group)} · ${fmt(group.other)} other incomplete · ${duration}`,
    `${indent}  ${metrics(group.usage)}`];
}

export function formatReport(r: Awaited<ReturnType<typeof scanSessions>>) {
  const date = (ms: number) => new Date(ms).toISOString().slice(0, 16).replace("T", " ");
  const middle = r.now - r.days * DAY_MS;
  const output = [`Pi efficiency · ${r.days}d vs previous ${r.days}d (UTC)`];
  for (const [label, p, start, end] of [
    ["Recent", r.recent, middle, r.now], ["Previous", r.previous, middle - r.days * DAY_MS, middle],
  ] as const) {
    output.push("", `${label}: ${date(start)} → ${date(end)}`,
      `Principal: ${fmt(p.assistant.responses)} responses · error/abort ${failure(p.assistant)} · ${fmt(p.compactions)} compactions`,
      `  ${metrics(p.principalUsage)}`,
      `Tools: ${fmt(p.tools.results)} results · error ${failure(p.tools)} · ${fmt(p.tools.bytes)} text B (${fmt(p.tools.textSamples)} results with content)`,
      `  By tool (results/text B): ${p.toolBuckets.map((b) => `${b.name} ${fmt(b.results)}/${fmt(b.bytes)}`).join(" · ")}`,
      `Children: ${fmt(p.child.runs)} runs · failed/timeout ${failure(p.child)} · ${fmt(p.child.other)} other incomplete · ${fmt(p.child.unattributedResults)} results missing child details`,
      `  ${metrics(p.child.usage)}`);
    for (const role of p.roles) {
      if (!role.runs) continue;
      output.push(...formatChild(role.name, role, "  "));
      if (role.name === "worker") {
        for (const profile of p.workerProfiles) {
          if (!profile.runs) continue;
          const label = profile.name === "unknown" ? "unknown (untagged/unrecognized)" : profile.name;
          output.push(...formatChild(label, profile, "    "));
        }
      }
    }
  }
  output.push("", `Coverage: ${fmt(r.files)} files · ${fmt(r.duplicates)} replay rows skipped · ${fmt(r.noId)} rows without usable ID`,
    `Skipped: ${fmt(r.unreadable)} read errors/limits · ${fmt(r.malformed)} invalid rows · ${fmt(r.oversized)} oversized · ${fmt(r.undated)} undated${r.rootMissing ? " · no session directory" : ""}`,
    "Tokens: input / output / cache read / cache write. Rates use known outcomes only.",
    "Persisted evidence only; child internals and unrecorded work are not measured. Reported cost is not a bill.");
  return output.join("\n");
}
