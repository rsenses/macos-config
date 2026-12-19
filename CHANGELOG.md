# Changelog holi

All notable changes to this project are documented here using Keep a Changelog and Semantic Versioning.

## [Unreleased]

### Added

- Pi's manual `/code-review` command runs complete project validation, uses workers for scoped corrections, and invokes the read-only reviewer with behavioral evidence; corrections require full revalidation without enabling automatic suites in ordinary sessions.
- On Linux, mise installs PCOV automatically when PHP 8.3, 8.4 or 8.5 is installed or updated.
- Herdr creates a workspace with `prefix+n` or `cmd+n`; the old Notes shortcut has been removed.
- Herdr app's personal settings, keyboard shortcuts, theme, layout and mods can now be installed with Stow.
- `dev up` and `dev reload` accept an explicit `--no-reload` for Laravel, allowing installers to update `.env` without interrupting their requests; default startup behavior is unchanged.
- Pi's manual-only `code-reviewer` subagent reviews existing implementations for fidelity, bugs and integration, simplicity, and maintainability using read-only tools; it does not add an automatic development or validation stage.
- Pi's manual `/sharpen` command turns an imprecise request into the existing task brief without implementing, saving a plan, or launching subagents.
- Herdr opens an interactive popup shell with `prefix+j` or `cmd+j`, closing when the shell exits.
- `/efficiency [days]` compares local Pi usage, recorded costs, tool output, worker profiles and failures with the preceding period without sending session data to a model.
- Silent Pi cache diagnostics record per-run keyed request fingerprints, input-block fingerprints, response request IDs and token usage without saving prompts, tool content or credentials. Each run writes and rotates its own local log; the extension adds no tools, notices, model calls or payload changes.
- A read-only Pi session usage analyzer reports local role/model token and historical-cost aggregates without exporting conversation or tool content, or modifying Pi's runtime behavior.
- `dev` accepts repeated `EXTRAS=` commands in a project's `.config/caddy` and manages them through `up`, `down`, `reload`, `status`, and `down-all`. Each command gets an independent log/state file and verified process ownership; startup failures roll back already-started extras, the main server, and Caddy routes, and lifecycle commands stop recorded extras even after the configuration changes.

### Fixed

- Neovim diagnostics use the 0.13-compatible sign configuration instead of the removed severity-table status formatter.
- Neovim's experimental UI2 uses `messagesopt` for its five-second message timeout, fixing startup on Neovim 0.13.
- Pi's `ops` distinguishes one-task worker stops from coordinator continuity: authorized, dependency-ready work continues past milestones and isolated blockers without expanding scope or bypassing approval gates.
- Herdr opens LazyGit with `prefix+shift+g` or `cmd+shift+g`, and Herdr app with `cmd+shift+g`; `prefix+l` and `cmd+l` focus the pane to the right instead.
- Pi's domain clarification consistently uses the project's established glossary; `CONTEXT.md` remains the default when none exists.
- Pi now includes both dashboard skills and their references directly, without machine-specific links. TypeScript 7 uses its native language server; older setups retain `typescript-language-server`.
- Pi worktree summaries preserve Git pathnames, and new backlogs no longer count their instructional placeholder as pending work.
- Pi's provider-free regressions now verify completed-plan reuse without depending on obsolete system-prompt wording, and the scout fixture and model table match its current configuration.
- Pi planning and execution briefs now pass task-relevant skill criteria to children running with skills disabled; full-validation guidance uses project-specific commands and distinguishes user-confirmed checks from agent runs.
- `dev` now recognizes versioned PHP executables such as `php7.4`, avoiding false startup failures and stale-process warnings for mise-linked system PHP.
- Pi's subagent model table now matches the agent definitions; test comments distinguish extra fixture models from actual role assignments.
- Pi's provider-free integration tests now model the configured scout/worker `max` thinking level and use the installed SDK's current agent-start event signature.
- Global Composer packages now use a stable `~/.config/composer` home across mise PHP versions, with their executables available in zsh's PATH.
- Replaced the Herdr Neovim sidebar plugin action with `prefix+shift+e`, which opens a right-side Neovim pane using the platform's `nvim` from `PATH`.
- Herdr's `prefix+e` Neovim command now starts with a space so zsh's `HIST_IGNORE_SPACE` keeps it out of history.
- Ghostty now releases Cmd+1…9 so Herdr can receive the direct tab-switch shortcuts instead of Ghostty intercepting them.
- Legacy plan recovery no longer treats a modern full-UUID plan from another session as a short-ID legacy candidate when sessions share an eight-character prefix; genuine legacy recovery and identity checks remain intact.
- The memory extension suite no longer asserts the pre-humanization plan format. `Current Step` and `Active task` assertions now expect resolved descriptions with their task IDs, and the suite passes again instead of failing on stale expectations.
- `chrome-devtools-mcp` is pinned to `1.10.1` instead of `@latest`. A new release can change the server's instructions and tool list, which rewrites the `mcp_servers` system-prompt section and the request's tool declarations, invalidating the prompt cache mid-session.

### Changed

- Pi offers an explicit `fast` worker profile for mechanical edits alongside the default `standard` profile. Tool output guidance favors filtered evidence, and Cloudflare specialists load through the `cloudflare` skill or explicit commands.
- Cache diagnostics now expire after 30 days with a best-effort 256 MiB cap, protecting recently active runs. Session history is unaffected.
- Pi defaults to one worker for nontrivial authorized implementation and targeted checks, while the principal owns architecture, integration and acceptance. The `ops` skill defines when to work directly or use a specialist; approval and validation gates are unchanged.
- Neovim keeps the cursor centered at the end of files, shows diagnostic counts by severity in the statusline, and uses native Lua callbacks for file finding and the current yank-highlight API.
- Pi favors direct technical conversation over report templates, separates detailed internal artifacts from concise user-facing explanations, and distinguishes design discussion from requests to plan or implement.
- Pi's `ops` loads detailed brief and review-findings contracts only when needed, consolidates clarification rules, and leaves the full validation protocol in `/code-review` while preserving its manual-only scope.
- Pi separates shared operational policies from plan workflows: a shared memory reference defines selection and format, `/plan` owns proposal creation, and `/run-plan` owns execution and acceptance, including directly authorized plan execution without extra command-specific approval.
- Pi's `ops` ties task acceptance to observable outcomes and agreed evidence, keeps unverified implementations pending, and requires scoped configuration and workflow checks for authorized publications without granting new permissions or automatic full validation.
- Pi's shared system guidance delegates operational rules to `ops`; `/code-review` reuses those contracts with shorter instructions while retaining full-suite validation and bounded correction reviews.
- Herdr opens CodeDiff with `prefix+e` or `cmd+e` in a full temporary pane, like LazyGit.
- Herdr app no longer shows the Files and Changes panels; Cmd+G opens Worktrunk again.
- Shortened Pi's shared instructions, core skills, prompts and subagent guidance while preserving workflow gates, role boundaries and operational contracts.
- Pi plan proposals present every task in order with its outcome and dependencies, inviting confirmation or adjustments within the existing planning exchange; backlog, plan and worker-brief responsibilities are explicit.
- Pi's existing `grill-with-docs` skill follows decision dependencies, avoids redundant questioning and parallel glossaries, and respects read-only review roles without importing new skills or approval phases.
- PHP and Composer use the system temporary directory again instead of `~/.cache/php-tmp`; zsh no longer adds the temporary-directory INI to PHP's scan path.
- Pi's execution guidance now makes one-task worker handoffs and coordinator acceptance explicit, favors the smallest sufficient change, and documents the checklist syntax recognized by the plan reader.
- `/run-plan` now explicitly checks the current plan against later user decisions already available in context, stopping only for material contradictions without adding a new phase or historical search.
- Pi's preparation now makes material ambiguities explicit without adding routine confirmations; coordinators assess review findings against user intent and evidence rather than applying recommendations automatically. Selective pstack sources and MIT attribution are recorded in `pi/PSTACK-NOTICE.md`; the read-only consumer-impact lens is available through the separately requested, manual-only code reviewer.
- Pi skill descriptions now state concrete usage triggers and distinguish overlapping development, Laravel simplification, and dashboard design workflows without changing their instructions or invocation settings.
- Herdr's Worktrunk plugin now requests popup pickers instead of split panes.
- Herdr's Cmd+W now closes the focused pane, cascading to its tab and workspace when empty, replacing Cmd+X for pane closure.
- Herdr's keymap now pairs prefixed tab and pane-split actions with Cmd shortcuts, while workspace navigation uses prefixed arrows and indexed jumps.
- Pi's always-on instructions now make token efficiency explicit and point to `ops` for the canonical plan, handoff, and validation contracts. Planning/execution/review/finalization prompts reuse those contracts instead of restating them; read-only Git inspection no longer forces implementation skills, and focused security review uses guidance mode with benefit-driven delegation.
- Planner guidance no longer sets an output-length target and favors verifiable outcomes with only the execution detail needed, while retaining decisions, acceptance, risks and pending work.
- The memory extension now treats the Markdown plan as the sole source of progress. Plan contents are available through explicit tools; remaining lifecycle hooks maintain only the existing status UI and never publish plan text. Session/branch-scoped selection and its confirmations remain intact. Coordinators consult the document at start or resume and update it after accepting verified work, with bounded task briefs for workers.
- Consolidated Pi's full implementation validation contract in `ops` while keeping its fix-then-full-test gate and explicit approvals. `/plan` now records only the brief before invoking its mandatory planner; `/review-plan` uses the supported argument placeholder and never falls back to the newest file. General delegation is benefit-driven, changelog creation follows explicit project/user requirements, and debugging no longer requires a fixed hypothesis count or an arbitrary refactor-size threshold. Per-model startup thinking now records Luna `xhigh` and Sol 6.1 `low` without changing the selected default model or child profiles.
- Pi now requires concise, plain-language plan proposals, progress, blockers, resumptions, and completion reports while retaining detailed execution plans and validation gates.
- Planner profiles now use `openai-codex/gpt-6.1-sol` at `low` by default, with justified `medium` and `high` escalation. Profile names are now `low`, `medium`, and `high`, replacing `habitual`, `diseno`, and `delicado`.
- `/plan` now always delegates design to the `planner` subagent; the selected model no longer writes the plan itself. Outside `/plan`, simple work may still be handled directly without a plan.
- Niche Cloudflare skills (Sandbox SDK family, Wrangler, Durable Objects, Workers best practices, Next.js, Agents SDK, Email Service, Turnstile, Cloudflare One migrations) are no longer advertised in every session; `cloudflare` and `cloudflare-one` route to them by name and path, and each remains loadable with `/skill:<name>`.
- The system prompt keeps a short always-on core: the delegation contract, context budget, and manual-only plan-reviewer rule moved to the `ops` skill, which `APPEND_SYSTEM.md` now points to. Planner optionality is stated once, with `/plan` as the mandatory exception.
- `laravel-code-simplifier` is now a skill loaded on demand; the slash command is a short loader that preserves its behavior-preservation and no-commit rules.
- Pi reports significant prompt-cache misses (`showCacheMissNotices`) so cache behaviour can be measured.
- The plan footer line is now the only plan UI: the widget above the prompt input is gone, so no plan title or status is rendered there.
- The planner approval dialog now shows the coordinator's suggestion instead of a bare model list: the optional planner-only `subagent` argument `profileReason` carries the concrete justification, the dialog leads with `recommended <level>: <reason>` and marks that option `Approve <level> (recommended)`. Every other level stays selectable and cancel stays last; the dialog was and remains mandatory for planner launches.
- Pi's `researcher` subagent now uses `opencode-go/muse-ember-1.1-free` at `max` thinking instead of `opencode-go/kimi-k3.1-pro`.
- Pi's `scout` subagent now uses `opencode-go/muse-ember-1.1-free` at `max` thinking instead of `opencode-go/claude-haiku-5-5`.

### Removed

- Duplicate changelog policy injected by the memory extension (it is already in `APPEND_SYSTEM.md`) and duplicate ast-grep usage guidelines (the `ast-grep` skill covers them).
- Stale `design-taste-frontend` and duplicate `security-audit` symlinks from `.pi/agent/skills`; `security-audit` remains in `.agents/skills`.

### Fixed

- The `subagent` tool description hardcoded the planner model, which could drift from `PLANNER_PROFILES`. It is now derived from that table, whose default is the single source of truth, and the planner agent frontmatter is annotated as documentation only.
- Moved memory regression tests outside Pi's extension discovery directory so they are not loaded as extension factories.
- Plan status displays resolve task IDs to descriptions and preserve next-step and blocker explanations instead of relying on opaque task codes.
- Planner launches without an explicit profile fail when low is unavailable instead of proposing a higher thinking level.
