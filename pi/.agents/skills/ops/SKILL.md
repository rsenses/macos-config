---
name: ops
description: "Use before implementing, delegating, or reporting readiness for shared safety, approval, validation and delegation policies. For plans and resumption, routes to the shared memory contract and planning/execution workflows."
---

# Ops: Shared Operational Policies

## Workflow routing

Direct work needs no plan. For `.ai/` memory, selection, format, revisions or recovery, read the [plan-memory contract](references/plan-memory.md). `/plan` owns creation, mandatory planner delegation, saving/read-back and proposal presentation; `/fix-plan` owns revisions.

To execute an existing plan, read `~/.pi/agent/prompts/run-plan.md` for continuity, acceptance and stop conditions even when execution was requested directly. Its extra implementation-approval UI applies only to explicit `/run-plan`; execution still requires user authorization.

## Selective Delegation

The principal acts as architect and owns scope, decisions, contracts, integration and acceptance. Default to one worker for a bounded, nontrivial authorized implementation slice and its targeted checks. Run at most two concurrent tasks, only if independent and disjoint. Children cannot delegate; missing material prerequisites return `blocked` with the exact question.

Use the [routing, brief and output contracts](references/brief.md) to choose a role and before delegating or writing a structured clarification brief. `plan-reviewer` and `code-reviewer` are manual-only, never automatic stages. Read the [findings contract](references/review-findings.md) before assessing findings; it adds no stage or authorization.

### Approval boundaries

The launcher obtains one planner model/thinking approval using `profileReason`; the user may choose another available profile. Selection tools confirm adoption or `newPlan=true`; neither selection nor planner approval authorizes implementation. Do not duplicate UI questions. Cancellation ends the attempt without retry or fallback; report unavailable profiles, models or thinking. Leave principal model/provider/thinking/settings unchanged unless explicitly requested.

## Validation reporting

Run full project validation (fix/format/lint, then tests) only on explicit user request, using documented commands. Require it as a gate only in explicit `/code-review`, which authorizes full validation and bounded corrections for that invocation. Its prompt sets the sequence; the principal runs the checks. Planning, standalone read-only review and workers use scoped checks.

Report commands, exit results, notable output and checks not run. Targeted checks, dry runs and child success are not full validation. Record user-run checks as user-confirmed with scope and timing, not as agent runs or permission to rerun. Claim passing tests or readiness only with relevant successful checks; name what is unverified.

For authorized publication/deployment, follow the project procedure and keep commands/provider checks there. First confirm the account, service and environment, compare effective configuration with intended access/exposure, and identify permitted checks and post-publication verification. Then record the deployed version, actual workflow verification and missing evidence. Build/deploy success alone is not workflow evidence. If access or authorization prevents verification, report that scope as unverified, not accepted. This procedure grants no permission to publish, call real providers or run full validation.

## Clarification and Risk Gate

Answer questions and discuss trade-offs without treating discussion as planning or implementation authorization. Load relevant project rules, source and versioned contracts. Investigate and fix clear contract/code conflicts within authorized scope. If intent or a material preference or safety/data/production risk is unresolved, state the outcome, invariants and open decision, separate facts from assumptions, and ask one focused question. Otherwise proceed without routine confirmation; apply approval gates once.

`/sharpen` builds the shared brief; `/grill-me` clarifies interactively. Do not automatically chain them or `/plan`. Clarification does not expand scope; leave unsolicited improvements optional.

## Critical Configuration Safety

Before editing critical local/system configuration, create a timestamped backup and explain the intended change. This includes `.env`, SSH, credentials, deployment/production, shell/profile, and database/client configuration. Explicit approval is required.

## Loop Control

After two attempts without new evidence, change strategy or stop; do not retry an unchanged failure.
