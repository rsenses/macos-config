# Evaluate capabilities by page type

This is a product review matrix, not a mandatory feature list.
Use it to assess existing behavior and authorized new workflows.

**Do not add functionality to improve an interface visually unless the user
explicitly requests or authorizes it.** This includes search, filters, selection,
bulk actions, palettes, navigation, new actions, and new states.

1. Classify the page and its primary user job.
2. Inventory existing capabilities, behavior, and backend contracts.
3. Refine those capabilities within scope.
4. Explain consequential gaps as proposals; request authorization before adding.
5. Implement approved interactions with real behavior, not clickable stubs or
   pretend success. Report blocked backend work rather than shipping fake controls.

Use the Flux patterns in [components.md](components.md).

## Page types

| Type               | Primary job                                             |
| ------------------ | ------------------------------------------------------- |
| Overview           | Understand operational health and jump to relevant work |
| Collection / table | Find, scan, compare, and act on records                 |
| Inbox / queue      | Inspect and process the next item efficiently           |
| Detail             | Understand and change one entity                        |
| Workflow / monitor | Track progress and recover from failures                |
| Create / edit      | Complete a coherent form accurately                     |
| Settings           | Find and change configuration in the right scope        |

## Review every page

Assess clarity of purpose, action hierarchy, responsive layout, keyboard access,
permissions, and relevant feedback. Preserve existing loading, error, and empty
paths. Visual refinement of an existing state (copy, spacing, emphasis, loading or
disabled styling) is normal refinement. A state that needs new logic, data, or
behavior is a proposal: do not build an interface that appears to do what the
application cannot yet do. A read-only page need not acquire a primary action.

Shareable state must preserve access control. A URL is not permission to read
or mutate a record.

## Collection / table

| Capability to evaluate | When useful / design criterion                                          |
| ---------------------- | ----------------------------------------------------------------------- |
| Search                 | Records exceed practical scanning; scope and no-results meaning clear   |
| Filters                | Repeated domain questions need narrowing; show active constraints/reset |
| Sort                   | Comparing or prioritizing by meaningful columns; valid fields only      |
| Selection              | Real multi-record work exists, not just “complete table” aesthetics     |
| Bulk actions           | Safe batch semantics, explicit scope/count, shared single-item verbs    |
| Confirmation           | Consequences justify it; identifies targets and irreversibility         |
| Row actions            | Near the record, overflow for secondary verbs, visible navigation       |
| Counts                 | Help orientation; distinguish total from filtered/current-page counts   |
| Pagination             | Bound large result sets; preserve query and sort while paging           |
| Refresh                | Operational need for current data; stable context and honest freshness  |

### Selection contract

When selection is in scope:

- Highlight/focus differs from selected membership.
- State whether select-all means current page or all matching records.
- Define what happens on filter, sort, and page changes.
- Reauthorize targets server-side; never trust client IDs alone.
- Report partial batch failures without presenting the whole batch as successful.
- Confirm consequential bulk actions with target count; use existing undo policy.
- Range selection is a separate interaction to assess, not an automatic addition.

## Overview

Evaluate compact actionable metrics, needs-attention records, recent activity,
and links to daily work. Do not add vanity charts or four stat cards by default.
Refresh/polling is justified only by the operational freshness requirement.

## Inbox / queue

Evaluate scan → inspect → act → next. Peek or split view can retain list context
when already present or authorized. Keyboard paths and bulk actions should serve
real repeated work, not impose a universal tracker workflow.

## Detail

Evaluate identity, state, relevant metadata, actions, related data, edit feedback,
and return-to-collection context. Activity logs, child searches, and danger zones
depend on the domain and existing capabilities; do not manufacture them.

## Workflow / monitor

Evaluate current stage, known completion, freshness, and actionable error reasons.
Use native progress and status composition. Retry, cancel, filtering, search, and
batch operations are domain actions requiring existing support or authorization.
Do not imply retry is safe or cancellation instantaneous.

## Create / edit

Evaluate semantic grouping, minimal required input, safe defaults, dependencies,
inline validation, retained edits, and explicit save/cancel behavior.
Use modal, flyout, or full page according to task complexity—not field count alone.
Optional create-and-continue shortcuts require a real repeated-entry need.

## Settings

Separate account/workspace/integration scope. Prefer headings and functional
spacing over a card for every group. Evaluate explicit save vs autosave clarity,
long-page findability, and understandable dangerous actions.
Tables suit people/resources when comparison matters; search and bulk capabilities
are not inherently required.

## Review output

Separate:

- **Implemented:** authorized refinement and preserved behavior.
- **Proposed:** missing or improved capabilities with user benefit and scope.
- **Blocked:** approved behavior that cannot yet be completed safely.

Do not present a suggested feature matrix as completed functionality.
