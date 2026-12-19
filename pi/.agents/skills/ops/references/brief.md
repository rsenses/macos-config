# Brief and Output Contracts

## Routing

- **Direct:** Answer questions, do tiny edits and look up specific facts locally when handoff adds overhead. Use `web_fetch` for a known URL. For JSON extraction or statistics, aggregate directly with existing permitted tools and return only relevant fields, counts and exceptions; do not extend a child's permissions to do it.
- **`scout`:** Broad repository lookup when `read`, `grep`, `find` and `ls` suffice. Ask a focused question and request paths/ranges, not an inventory. If another tool is needed, use it directly only if already permitted.
- **`researcher`:** Multi-source external research; brief the remaining question and known sources, and request supported conclusions and uncertainty.
- **`planner`:** Required by `/plan`, otherwise for material design alternatives, not status updates. Neither planner nor scout is a routine preflight. Gather only enough evidence to brief a planner; do not draft a parallel design or fill blocked design gaps by guessing. Integrate the child's actionable design into the canonical plan once.
  - **Profile:** The coordinator uses `low` for simple, well-defined plans and `medium` for general work or when unsure (also the default if omitted). Use `high` only when exceptional architectural risk or uncertainty makes `medium` inadequate. If the profile, model, or thinking is unavailable, report the blocker; do not retry with a different profile or role or plan directly instead. Cancellation ends the attempt without retry.
- **`worker`:** One bounded, nontrivial authorized implementation slice and its targeted checks by default; give exact write ownership and applicable constraints.
- **`plan-reviewer`:** Manual-only, on explicit request for a saved plan or via `/review-plan`; never an automatic planning or execution step.
- **`code-reviewer`:** Manual-only, through `subagent` only when explicitly requested to review an existing implementation, including via `/code-review`. Never an automatic post-worker, pre-test, planning, `/run-plan`, acceptance or closing step. Include the current contract/plan if any, scoped diff (including relevant new files), and readable project/skill references. Findings do not authorize fixes or change validation policy.

## Brief

Every brief uses these headings:

- **Goal**: bounded outcome/scope and write permissions.
- **Known**: decisions, constraints, invariants, and existing changes to preserve.
- **Evidence**: checked paths/ranges/URLs or excerpts, plus the remaining unknown.
- **Acceptance**: observable result, including security and applicable changelog requirements.
- **Checks**: concrete permitted checks; never invent provider calls.
- **Stop**: ambiguity, scope conflict, missing evidence, or repeated failure without new evidence.

Pass the original request, decisions, later clarifications, established evidence and the remaining question—not a transcript, rediscovery request or only the plan/implementer's account. Separate decisions, verified facts and assumptions. Children run with `--no-skills`: supply relevant skill criteria in Known as short excerpts, or exact readable paths/sections with explicit read instructions if needed. Do not assign full-skill reads for trivial work.

## Output

Request only new findings and evidence, including targeted check results. As soft targets, aim for ~500 tokens for a lookup or worker handoff, ~1,000 for a config/research report and ~2,000 for exploration. Never omit required evidence, actionable plan details or failures to hit a target. Reuse inspected evidence without repeating reads or checks unless acceptance requires independent verification; all approval and validation gates still apply.

Child output starts with **Status** (`complete`, `partial`, `blocked`, `failed`, `cancelled`, `timed_out`), then its role's findings/changes, evidence, checks and unresolved items. Workers return **Status / Changes / Evidence / Checks / Unresolved**. Name the validation policy (`no-tests`, `targeted-check`, `add-test`, `test-first`, `defer-validation`) and concrete command or reason.
