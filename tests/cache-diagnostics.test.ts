import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, symlinkSync, truncateSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import extension, { createRecorder } from "../pi/.pi/agent/extensions/cache-diagnostics.ts";

function fixture(t: any) {
	const dir = mkdtempSync(join(realpathSync(tmpdir()), "cache-diagnostics-"));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	return join(dir, "requests.jsonl");
}
const model = { provider: "test", id: "test-model", api: "test-api", baseUrl: "https://secret-endpoint" };
const records = (file: string) => readFileSync(file, "utf8").trim().split("\n").map(line => JSON.parse(line));

test("records comparable keyed fingerprints without content, credentials or payload mutation", t => {
	const file = fixture(t);
	const recorder = createRecorder(file);
	const payload = { model: "test-model", instructions: "private instructions", input: [{ text: "private conversation" }], tools: [{ description: "private tool" }], prompt_cache_key: "private session", authorization: "private credential" };
	const before = structuredClone(payload);
	recorder.request(payload, "private session", model);
	recorder.request(payload, "private session", model);
	recorder.request({ ...payload, instructions: "changed", input: [{ text: "changed" }] }, "private session", model);
	assert.deepEqual(payload, before);
	const [a, b, c] = records(recorder.file);
	assert.equal(a.payload, b.payload);
	assert.equal(a.fields.tools, c.fields.tools);
	assert.notEqual(a.fields.instructions, c.fields.instructions);
	assert.notEqual(a.chunks[0], c.chunks[0]);
	assert.equal(a.session, b.session);
	assert.equal(b.request, 2);
	const text = readFileSync(recorder.file, "utf8");
	for (const secret of ["private", "secret-endpoint", "authorization"]) assert.ok(!text.includes(secret));
	assert.equal(statSync(recorder.file).mode & 0o777, 0o600);
	const other = createRecorder(fixture(t));
	other.request(payload, "private session", model);
	assert.notEqual(a.payload, records(other.file)[0].payload);
});

test("keeps stable input chunks across appends and bounds fingerprint count", t => {
	const file = fixture(t);
	const recorder = createRecorder(file);
	recorder.request({ input: "a".repeat(20000) }, "session", model);
	recorder.request({ input: "a".repeat(20000) + "b" }, "session", model);
	recorder.request({ input: "a".repeat(3 * 1024 * 1024) }, "session", model);
	const [a, b, c] = records(recorder.file);
	assert.deepEqual(a.chunks.slice(0, 2), b.chunks.slice(0, 2));
	assert.equal(c.chunks.length, 256);
	assert.equal(c.truncated, true);
});

test("records only response allowlist and numeric usage, including zero cache hits", t => {
	const file = fixture(t);
	const recorder = createRecorder(file);
	recorder.request({}, "session", model);
	recorder.response(200, { "x-request-id": "req-123", authorization: "secret", "set-cookie": "secret" });
	recorder.usage({ input: 120493, output: 64, cacheRead: 0, cacheWrite: 0 }, "toolUse");
	const [, response, usage] = records(recorder.file);
	assert.equal(response.requestId, "req-123");
	assert.equal(usage.request, response.request);
	assert.equal(usage.cacheRead, 0);
	assert.ok(!readFileSync(recorder.file, "utf8").includes("secret"));
});

test("rotates to one previous file and storage failures do not throw", t => {
	const file = fixture(t);
	const recorder = createRecorder(file, 4096);
	for (let i = 0; i < 20; i++) recorder.request({ input: "hello" }, "session", model);
	assert.ok(statSync(recorder.file).size <= 4096);
	assert.ok(statSync(recorder.file + ".1").size <= 4096);
	const blocked = fixture(t);
	writeFileSync(blocked, "not a directory");
	const broken = createRecorder(join(blocked, "requests.jsonl"));
	assert.doesNotThrow(() => broken.request({}, "session", model));
	assert.doesNotThrow(() => broken.usage({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }, "error"));
});

test("separate runs write and rotate independent files", t => {
	const base = fixture(t);
	const first = createRecorder(base, 4096);
	const second = createRecorder(base, 4096);
	assert.notEqual(first.file, second.file);
	for (let i = 0; i < 20; i++) {
		first.request({ input: `first-${i}` }, "session", model);
		second.request({ input: `second-${i}` }, "session", model);
	}
	for (const recorder of [first, second]) {
		const run = records(recorder.file)[0].run;
		const lines = [recorder.file, recorder.file + ".1"].flatMap(path => records(path));
		assert.ok(lines.length > 1);
		assert.ok(lines.every(line => line.run === run));
	}
});

function loadExtension(agentDir: string) {
	const previous = process.env.PI_CODING_AGENT_DIR;
	process.env.PI_CODING_AGENT_DIR = agentDir;
	const handlers = new Map<string, Function>();
	try { extension({ on: (name: string, handler: Function) => handlers.set(name, handler) } as any); }
	finally {
		if (previous === undefined) delete process.env.PI_CODING_AGENT_DIR;
		else process.env.PI_CODING_AGENT_DIR = previous;
	}
	return handlers;
}

test("extension registers startup and observational hooks and returns no replacement payload", t => {
	const file = fixture(t);
	const handlers = loadExtension(join(file, ".."));
	assert.deepEqual([...handlers.keys()], ["session_start", "before_provider_request", "after_provider_response", "message_end"]);
	assert.equal(handlers.get("session_start")!({ reason: "startup" }), undefined);
	const payload = Object.freeze({ input: Object.freeze(["hello"]) });
	assert.equal(handlers.get("before_provider_request")!({ payload }, { sessionManager: { getSessionId: () => "session" }, model }), undefined);
	assert.equal(handlers.get("after_provider_response")!({ status: 200, headers: {} }), undefined);
	assert.equal(handlers.get("message_end")!({ message: { role: "assistant", usage: { input: 10, output: 1, cacheRead: 0, cacheWrite: 0 }, stopReason: "stop" } }), undefined);
	const logDir = join(file, "..", "cache-diagnostics");
	const logName = readdirSync(logDir).find(name => /^requests\.[\w-]+\.jsonl$/.test(name));
	assert.ok(logName);
	assert.equal(records(join(logDir, logName)).length, 3);
});

const log = (id: number) => `requests.00000000-0000-4000-8000-${String(id).padStart(12, "0")}.jsonl`;
const day = 24 * 60 * 60 * 1000;
function historyFile(dir: string, name: string, daysAgo: number, mib?: number) {
	const path = join(dir, name);
	writeFileSync(path, "fixture");
	// Set logical size without writing hundreds of MiB of fixture data.
	if (mib !== undefined) truncateSync(path, mib * 1024 * 1024);
	const time = new Date(Date.now() - daysAgo * day);
	utimesSync(path, time, time);
}

test("startup prunes expired runs once, without touching unrelated files or symlinks", t => {
	const agentDir = join(fixture(t), "..");
	const dir = join(agentDir, "cache-diagnostics");
	mkdirSync(dir);
	mkdirSync(join(agentDir, "sessions"));
	historyFile(dir, log(1), 40);
	historyFile(dir, log(1) + ".1", 45);
	historyFile(dir, log(2) + ".1", 40); // Orphaned rotation.
	historyFile(dir, log(3), 25);
	historyFile(dir, log(3) + ".1", 40); // Age is measured by the newest member.
	historyFile(dir, log(4) + ".1", 40);
	historyFile(dir, "requests.jsonl", 40);
	historyFile(dir, "requests.not-a-uuid.jsonl", 40);
	historyFile(dir, log(6) + ".2", 40);
	historyFile(join(agentDir, "sessions"), log(4), 40);
	symlinkSync(join(agentDir, "sessions", log(4)), join(dir, log(4)));
	mkdirSync(join(dir, log(5)));
	historyFile(join(dir, log(5)), log(1), 40);
	const before = readdirSync(dir).sort();
	const start = loadExtension(agentDir).get("session_start")!;
	start({ reason: "reload" });
	assert.deepEqual(readdirSync(dir).sort(), before);
	start({ reason: "startup" });
	assert.deepEqual(readdirSync(dir).sort(), before.filter(name => ![log(1), log(1) + ".1", log(2) + ".1"].includes(name)));
	assert.equal(readFileSync(join(agentDir, "sessions", log(4)), "utf8"), "fixture");
	assert.equal(readFileSync(join(dir, log(5), log(1)), "utf8"), "fixture");
	historyFile(dir, log(7), 45);
	start({ reason: "startup" });
	assert.ok(readdirSync(dir).includes(log(7)));
});

test("startup reduces matching history oldest-first over 256 MiB but keeps both members of recent runs", t => {
	const agentDir = join(fixture(t), "..");
	const dir = join(agentDir, "cache-diagnostics");
	mkdirSync(dir);
	historyFile(dir, log(1), 5, 65);
	historyFile(dir, log(1) + ".1", 6, 15);
	historyFile(dir, log(2), 3, 70);
	historyFile(dir, log(3), 0.1, 80);
	historyFile(dir, log(3) + ".1", 45, 50);
	historyFile(dir, log(4), 45, 1);
	historyFile(dir, log(4) + ".1", 0.1, 1);
	historyFile(dir, "unrelated.jsonl", 45, 100);
	loadExtension(agentDir).get("session_start")!({ reason: "startup" });
	assert.deepEqual(readdirSync(dir).sort(), [log(2), log(3), log(3) + ".1", log(4), log(4) + ".1", "unrelated.jsonl"]);
});

test("startup prunes history under a symlinked agent directory", t => {
	const root = join(fixture(t), "..");
	const agentDir = join(root, "agent");
	const target = join(root, "agent-target");
	const dir = join(target, "cache-diagnostics");
	mkdirSync(dir, { recursive: true });
	symlinkSync(target, agentDir, "dir");
	historyFile(dir, log(1), 40);
	historyFile(dir, log(1) + ".1", 45);
	historyFile(dir, log(2), 0.1);
	loadExtension(agentDir).get("session_start")!({ reason: "startup" });
	assert.deepEqual(readdirSync(dir), [log(2)]);
});

test("startup skips a symlinked diagnostics directory", t => {
	const agentDir = join(fixture(t), "..");
	const target = join(agentDir, "other");
	mkdirSync(target);
	historyFile(target, log(1), 40);
	symlinkSync(target, join(agentDir, "cache-diagnostics"), "dir");
	loadExtension(agentDir).get("session_start")!({ reason: "startup" });
	assert.deepEqual(readdirSync(target), [log(1)]);
});
