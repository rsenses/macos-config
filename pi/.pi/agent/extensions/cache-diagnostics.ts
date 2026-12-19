import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { appendFileSync, lstatSync, mkdirSync, readdirSync, realpathSync, renameSync, statSync, unlinkSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const DAY = 24 * 60 * 60 * 1000;
const HISTORY_LIMIT = 256 * 1024 * 1024;
const LOG_NAME = /^(requests\.[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.jsonl)(?:\.1)?$/;

function pruneHistory(currentFile: string) {
	try {
		const diagnosticsDir = dirname(currentFile);
		// The configured agent directory may be a symlink; the diagnostics leaf may not.
		const dir = join(realpathSync(dirname(diagnosticsDir)), basename(diagnosticsDir));
		const directory = lstatSync(dir);
		if (!directory.isDirectory() || realpathSync(dir) !== dir) return;
		const now = Date.now();
		const activeAfter = now - DAY;
		const expiresBefore = now - 30 * DAY;
		const currentName = basename(currentFile);
		const stat = (path: string) => lstatSync(path, { throwIfNoEntry: false });
		const isLog = (file: ReturnType<typeof stat>) => file?.isFile() && file.nlink === 1;
		const names = new Set<string>();
		for (const name of readdirSync(dir)) {
			const base = LOG_NAME.exec(name)?.[1];
			if (base) names.add(base);
		}

		let total = 0;
		const candidates = [];
		for (const name of names) {
			const paths = [join(dir, name), join(dir, name + ".1")];
			const files = paths.map(stat);
			const size = files.reduce((sum, file) => sum + (file && isLog(file) ? file.size : 0), 0);
			total += size;
			// Use the newest member's mtime for the entire run, including during rotation.
			const newest = Math.max(...files.map(file => file?.mtimeMs ?? -Infinity));
			if (name === currentName || newest >= activeAfter || files.some(file => file && !isLog(file))) continue;
			candidates.push({ paths, files, newest, size });
		}

		for (const { paths, files, newest, size } of candidates.sort((a, b) => a.newest - b.newest)) {
			if (newest >= expiresBefore && total <= HISTORY_LIMIT) break;
			for (const [index, path] of paths.entries()) {
				if (!files[index]) continue;
				const currentDir = lstatSync(dir);
				if (!currentDir.isDirectory() || currentDir.dev !== directory.dev || currentDir.ino !== directory.ino) return;
				// Recheck both names, including an absent sibling, before each unlink.
				if (!paths.every((name, i) => {
					const before = files[i];
					const after = stat(name);
					if (!before || !after) return before === after;
					return isLog(after) && after.dev === before.dev && after.ino === before.ino
						&& after.size === before.size && after.mtimeMs === before.mtimeMs && after.ctimeMs === before.ctimeMs;
				})) return;
				unlinkSync(path);
				files[index] = undefined;
			}
			total -= size;
		}
	} catch {
		// Missing, inaccessible or changing storage must not interrupt startup.
	}
}

// Observation only: no payload/header changes, tools, prompts, notices or model calls.
// Hooks run in extension order: these fingerprints are not proof of final wire bytes.
export function createRecorder(file: string, limit = 2 * 1024 * 1024) {
	const key = randomBytes(32); // Never persisted; prevents guessing content from hashes.
	const run = randomUUID();
	const logFile = join(dirname(file), `${basename(file, ".jsonl")}.${run}.jsonl`);
	const hash = (value: unknown) => createHmac("sha256", key).update(JSON.stringify(value) ?? "undefined").digest("hex");
	let request = 0;
	let disabled = false;
	function write(type: string, data: Record<string, unknown>) {
		if (disabled) return;
		try {
			mkdirSync(dirname(logFile), { recursive: true, mode: 0o700 });
			const line = JSON.stringify({ time: new Date().toISOString(), run, request, type, ...data }) + "\n";
			let size = 0;
			try { size = statSync(logFile).size; } catch (error) {
				if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
			}
			if (size + Buffer.byteLength(line) > limit) renameSync(logFile, logFile + ".1");
			appendFileSync(logFile, line, { mode: 0o600 });
		} catch {
			// Diagnostics must never break inference; stop recording on storage failure.
			disabled = true;
		}
	}
	return {
		file: logFile,
		request(payload: unknown, session: string, model: { provider?: string; id?: string; api?: string; baseUrl?: string } | undefined) {
			request++;
			const body = payload as Record<string, unknown>;
			const fields: Record<string, string> = {};
			for (const name of ["model", "instructions", "system", "tools", "input", "messages", "prompt_cache_key", "reasoning", "previous_response_id"]) {
				fields[name] = hash(body?.[name]);
			}
			const input = Buffer.from(JSON.stringify(body?.input ?? body?.messages ?? null));
			const chunks: string[] = [];
			for (let offset = 0; offset < input.length && chunks.length < 256; offset += 8192) {
				chunks.push(createHmac("sha256", key).update(input.subarray(offset, offset + 8192)).digest("hex"));
			}
			write("request", {
				session: hash(session), provider: model?.provider, model: model?.id, api: model?.api,
				endpoint: hash(model?.baseUrl), payload: hash(payload), fields,
				options: hash(Object.fromEntries(Object.entries(body ?? {}).filter(([name]) => name !== "input" && name !== "messages"))),
				inputBytes: input.length, chunkBytes: 8192, chunks, truncated: input.length > 256 * 8192,
			});
		},
		response(status: number, headers: Record<string, string>) {
			const id = headers["x-request-id"];
			write("response", { status, requestId: id && /^[\w-]{1,128}$/.test(id) ? id : undefined });
		},
		usage(usage: { input: number; output: number; cacheRead: number; cacheWrite: number }, stopReason: string) {
			write("usage", { input: usage.input, output: usage.output, cacheRead: usage.cacheRead, cacheWrite: usage.cacheWrite, stopReason });
		},
	};
}

export default function (pi: ExtensionAPI) {
	const agentDir = process.env.PI_CODING_AGENT_DIR?.replace(/^~(?=\/|$)/, homedir()) ?? join(homedir(), ".pi", "agent");
	const recorder = createRecorder(join(agentDir, "cache-diagnostics", "requests.jsonl"));
	let swept = false;
	pi.on("session_start", (event) => {
		// No cleanup on module import, factory invocation, or session replacement.
		if (event.reason !== "startup" || swept || !isAbsolute(agentDir)) return;
		swept = true;
		pruneHistory(recorder.file);
	});
	pi.on("before_provider_request", (event, ctx) => {
		try { recorder.request(event.payload, ctx.sessionManager.getSessionId(), ctx.model); } catch { /* observation only */ }
	});
	pi.on("after_provider_response", (event) => { recorder.response(event.status, event.headers); });
	pi.on("message_end", (event) => {
		if (event.message.role === "assistant") recorder.usage(event.message.usage, event.message.stopReason);
	});
}
