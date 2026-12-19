# Pi subagents

Six bounded roles; the principal coordinates and verifies acceptance. `plan-reviewer` and `code-reviewer` are manual-only; neither may be dispatched solely by the coordinator's own decision.

| Agent | Model / thinking | Tools |
|---|---|---|
| scout | `openai-codex/gpt-6-luna` / **medium** | read, grep, find, ls |
| researcher | `openai-codex/gpt-6.1-terra` / **medium** | codex-research, web_fetch |
| planner (default `medium`) | `openai-codex/gpt-6.1-sol` / **medium** (`low` and `high` available) | read, grep, find, ls |
| worker (default `standard`) | `openai-codex/gpt-6.2-sol` / **medium** (`fast`: **low**) | read, write, edit, grep, find, ls, safe_bash, ast_grep, web_fetch |
| plan-reviewer (manual-only) | `openai-codex/gpt-6.3-astra` / **medium** | read, grep, find, ls |
| code-reviewer (manual-only) | `openai-codex/gpt-6.3-astra` / **medium** | read, grep, find, ls |

Non-planner defaults come from the [role frontmatter](agents/). The planner's effective model and thinking come from `PLANNER_PROFILES` in [`index.ts`](index.ts), not its frontmatter.

### Planner profiles

The `subagent` tool accepts an optional planner-only `profile`: `low`, `medium` (default when omitted), or `high`. Each pins `openai-codex/gpt-6.1-sol` at the matching thinking level. The coordinator chooses using the [ops routing rules](../../../../.agents/skills/ops/references/brief.md#routing). Planner launch needs no approval UI and works headless; plan selection and implementation approvals are separate.

Unknown profiles, passing `profile` to another role, a missing or out-of-scope model, and unsupported thinking fail before spawn. A non-empty model scope (`enabledModels`) must include the exact model; an empty scope accepts any registry model. There is no fallback or silent clamping. The result details record the selected profile and effective model/thinking.

### Worker profiles

- Omit `workerProfile` or set `"workerProfile": "standard"` to use the worker's frontmatter model and thinking. Use this for work that needs discovery, judgment, or carries material risk.
- Set `"workerProfile": "fast"` only for an already-authorized, well-specified, low-risk mechanical edit with a targeted check. It uses the same model, tools, and worker contract, with `low` thinking.

`workerProfile` is worker-only. Unknown profiles, a missing configured model, or unsupported thinking fail before launch; there is no fallback. The selected profile is recorded in the result. Worker profiles do not authorize implementation.

**Delegation policy.** Default to one worker for nontrivial authorized implementation and its targeted checks; the principal owns scope, decisions, contracts, integration and acceptance. See the `ops` skill (`~/.agents/skills/ops/SKILL.md`) for role routing, exceptions and gates. Principal settings remain unchanged.

**Plan format.** The shared `~/.agents/skills/ops/references/plan-memory.md` contract defines the canonical `## TL;DR`, `## Current Step` (Current/Next/Blockers) and top-level Tn Tasks format. The Markdown plan is the sole source of progress: the coordinator reads it explicitly at start/resume and updates it only after accepting verified work; planner only proposes, and workers receive bounded task briefs rather than managing the full plan. No lifecycle hook synchronizes plan contents into the conversation. `select_session_plan` and `newPlan=true` confirm in their tool UI before changing selection; cancellation preserves existing state and selecting a plan does not approve implementation. The selection belongs to the full active branch, surviving compaction; legacy filename recovery is limited to sessions with no selection records anywhere.

**Role contracts.** Planner is read-only: no edits, provider calls, or nested delegation; it reuses the supplied Known/Evidence and returns one executable checklist (exact files/symbols, dependencies, acceptance, checks) with explicit unresolved questions or `blocked` instead of guesses. Worker executes one bounded implementation slice: it preserves unrelated changes, security/data-integrity invariants, user decisions and changelog policy, never delegates or invents missing dependencies, and returns exactly `Status`, `Changes`, `Evidence`, `Checks`, `Unresolved`. The `execution=` prefix below describes the process/protocol; it never certifies task acceptance — the principal verifies acceptance locally, and `blocked` is a recoverable outcome, not success.

Scout/planner deliberately lack shell, edit and mutating AST tools. Worker has local discovery, execution, structural editing and documentation retrieval. Researcher has real search, not merely URL extraction. LSP is not injected into every child: use the principal's configured server when semantic evidence is needed, and pass that evidence in the brief.

## Usage

```json
{
  "agent": "worker",
  "task": "Goal: ... Known: ... Evidence: ... Acceptance: ... Checks: ... Stop: ..."
}
```

`agent` and `task` are required. `cwd` is optional. Use `workerProfile` only for the worker and `profile` only for the planner (see above). Direct model and thinking overrides are rejected. No automatic provider fallback or paid subscription activation occurs.

### Manual implementation review

In a Pi conversation, explicitly ask:

> Invoke `code-reviewer` with the existing subagent tool to review this implementation. Use my original request and subsequent clarifications, the current contract/plan if any, and the diff for this work. Review only; do not apply fixes.

The coordinator calls `subagent` with `agent: "code-reviewer"`, `task` containing the existing Goal/Known/Evidence/Acceptance/Checks/Stop brief, and optionally `cwd` pointing at the target repository. Include the original request, clarifications and decisions, the scoped diff (or a readable artifact, including relevant untracked files), plan/contract if present, and readable project/skill paths. Children do not inherit conversation history. Do not pass planner profiles or a thinking override.

The agent returns Status / Findings / Evidence / Checks / Unresolved, distinguishing supported defects, pending hypotheses, and optional improvements, with priority, impact, locations, evidence, and minimum corrections. It reviews fidelity, bugs/integration, simplicity, then maintainability. For PHP/Laravel it explicitly reads `laravel-simplicity`. It can return no findings; it cannot edit, run code, delegate, or instruct a worker. The coordinator decides what to do with its recommendations.

This is not a new slash command or automatic stage. Worker completion, `/run-plan`, planning, tests, acceptance, and task closure do not invoke it. Manual-only routing is an instruction contract, not a new launcher authorization gate. As with other agent definitions, discovery occurs when the extension next initializes; adding the file does not update a running registry by itself.

A small local smoke comparison is recorded in `.ai/audits/2026-09-06-pi-harness/IMPLEMENTATION.md`; it is not an autonomous-coding benchmark. Flash remains a candidate after Go access is restored, not a configured dependency that currently fails.

## Dependencies and tool loading

- `web_fetch` and `ast_grep` are sibling **local extensions** in this repository.
- `safe_bash` is shipped in `tools/safe-bash.ts`: a command filter, **not a sandbox**.
- `codex-research` loads the pinned `pi-gpt-search` package from `~/.pi/agent/npm/node_modules/pi-gpt-search/src/index.ts`; it requires the existing Codex search credentials, independently of the researcher's model.
- Unknown tools and missing extension files fail explicitly. The unified `--tools` allowlist also restricts other tools registered by the same extension; loading search does not grant the deprecated `web` alias.

Custom tools require a mapping in `CUSTOM_TOOL_EXTENSIONS`. Native read/write/edit/bash/grep/find/ls need no extension. Do not give writers overlapping file ownership.

## Isolation and prompts

Children run with `--mode json -p --no-session --no-skills --no-extensions`, selected extension paths/tools, explicit `--model` and `--thinking`, and no prompt templates or themes. Conversation history and global APPEND_SYSTEM are not copied.

The shared `SYSTEM.md` replaces Pi's generic default only when neither the project's `.pi/SYSTEM.md` nor the global `~/.pi/agent/SYSTEM.md` exists. Explicit custom system prompts remain authoritative. Role text is appended; AGENTS.md/CLAUDE.md discovery remains enabled. The lean prompt avoids mandatory tours through unrelated Pi manuals.

Briefs must include relevant user decisions, existing changes, invariants, validation/changelog requirements and applicable skill references. Children share filesystem and inherited process environment; cwd and allowlists are **not security isolation**.

## Limits and observability

Optional `config.json` beside `index.ts`:

```json
{
  "maxConcurrency": 2,
  "timeoutMs": 600000,
  "maxOutputBytes": 16384,
  "maxOutputLines": 200
}
```

These are the defaults. Values must be positive; counts and output limits must be integers. The deadline includes the queue. Cancellation removes queued work or terminates the launched process group with TERM/KILL escalation. Processes that deliberately detach into another group are outside this guarantee; this is not a sandbox. Cleanup waiting is bounded.

Output is clipped by UTF-8 bytes and lines; full captured text is saved to a mode-0600 temporary artifact, with its path returned. Artifacts survive the invocation for recovery and remain until system/user cleanup. The presentation byte limit is additionally capped at 1 MiB; incomplete JSON event buffers are capped at 16 MiB. Recent tool previews and stderr are bounded.

The prefix `execution=complete|partial|failed|cancelled|timed_out` describes the **process/protocol**, not task correctness. A successful process may report task `Status: blocked`. Length-limited, deferred, empty and commentary-only responses do not certify completion. Partial evidence and error text are preserved; failed/timed-out execution sets Pi's error flag through `tool_result`, while cancellation is a normal outcome.

Usage is returned at the top level for Pi accounting, including reported nested-tool/compaction usage without counting detail trees twice. Details record requested/effective model, validated thinking, queue and total duration. Unreported backend costs (e.g. search) remain unknown, not zero.

## UI and extension API

Ctrl+O toggles a compact progress display and expanded task/output. Progress includes tool count, duration, context and usage.

Extensions may register definitions via `globalThis.__pi_subagents.registerAgent(config)` and remove them with `unregisterAgent(name)`. Required fields: name, description, tools, explicit provider/model, thinking, systemPrompt, filePath. Names must be simple alphanumeric/hyphen/underscore segments. Tool mappings must exist; nested `subagent` is rejected, including for dynamically registered definitions.

## Tests (no provider calls)

```sh
node --experimental-strip-types --test pi/.pi/agent/extensions/pi-subagents/helpers.test.ts
PI_SDK_ROOT=/absolute/path/to/pi-coding-agent \
  node --test pi/.pi/agent/extensions/pi-subagents/integration.test.mjs
```

The integration test loads the installed Pi SDK and actual tools. It runs a fixture Pi subprocess to verify worker profile launch arguments, rejection guards, error propagation, usage, and allowlists. It also tests bounded web recovery. Memory regressions use temporary SessionManagers to verify explicit reads after Markdown edits, session/branch selection across reopening and compaction, fail-closed missing selections, and UI/event effects without automatic plan messages. Plan-selection dialogs resolve only on an explicit fixture decision or the installed opts.signal cancellation contract; no file or pointer may be created while selection confirmation waits. It never calls a model or external website. Node 24 and the installed pinned extension dependencies are expected.
