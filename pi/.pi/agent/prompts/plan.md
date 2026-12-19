---
description: Create a risk-aware implementation plan with the planner
argument-hint: "<task>"
---

Plan for: $ARGUMENTS

Load `ops` for shared policies and the canonical brief; read `~/.agents/skills/ops/references/plan-memory.md` for selection, format and revisions. Use `architect` for design criteria. Planning only: implementation files are read-only.

1. Call `create_session_plan` once and use its exact path, reusing the active selection. Any adoption/new-plan confirmation belongs to the selection UI. Cancellation ends the attempt; selection is not implementation approval.
2. Gather minimal local evidence for the Goal/Known/Evidence/Acceptance/Checks/Stop brief. Include applicable `architect` criteria, the acceptance criteria in step 4 and a readable path to the shared plan-memory contract in Known under ops' selective skill-handoff rule. Before delegation, save only the brief, user decisions, existing changes and unresolved questions—not a full architecture survey or pre-written solution.
3. Invoke `subagent` with `agent: "planner"`, even for simple requests. Choose the `profile` using the planner routing rules in `~/.agents/skills/ops/references/brief.md`; do not ask for model or thinking approval.
4. Integrate the child's design into the same document, preserving order, material decisions/evidence, unresolved items and execution detail. Acceptance must name the observable user workflow or operational outcome, required environment and evidence. Distinguish synthetic checks from real integrations; working components alone do not establish an end-to-end outcome. Unresolved acceptance gaps remain explicit, not invented by the coordinator. Remove duplication; do not draft a competing solution or fill partial/blocked design gaps.
5. Save in the shared plan-memory format and read back the entire file (chunk if needed). Verify task IDs, dependencies, acceptance, checks, risks and pending work. Previews are insufficient; save/read-back failure is blocked.
6. Give a conversational summary in the user's language, normally under 120 words even for a large plan. Explain the proposed outcome, why this approach fits, and any material risk, blocker or decision the user needs to understand without opening the file. If input is needed, ask one focused question; otherwise skip requests for confirmation. Keep task lists, IDs, dependencies and implementation detail in the Markdown unless requested. State whether planning is complete or blocked; include the path only as a reference. Record revisions in the same plan. Planning does not authorize implementation or imply tests passed.
