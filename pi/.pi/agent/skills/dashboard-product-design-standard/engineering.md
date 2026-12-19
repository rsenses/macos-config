# Engineering choices that affect design

Default context: Laravel + Blade + Livewire + FluxUI. This file describes
interaction consequences, not a required application architecture.

## Truth and feedback

- Laravel/Livewire is the normal source of truth for persistent state,
  validation, and authorization.
- Show timely loading/disabled feedback while a server action runs; avoid
  duplicate submissions without implying it already succeeded.
- Preserve entered data and list context after validation or request failure.
- Use optimistic feedback only when simple, reversible, and worthwhile. Separate
  the interaction commit (immediate, reversible feedback) from the authoritative
  commit (server acceptance). Provide rollback or reconciliation; never assume
  financial or irreversible operations succeeded before server confirmation.
- Do not require client stores, offline queues, synchronization engines, or
  a client-rendered application to achieve a responsive interface.

## Tables and queries

Bound large collections with server pagination by default. Keep sorting/filter
inputs validated, reset or preserve pagination intentionally, and avoid layout
jumps during refresh. Check existing URL/state conventions before changing them.

Virtualization, polling, and background refresh are deliberate choices based on
volume and freshness—not automatic additions. Poll only where justified, avoid
stealing focus, and communicate stale/failing data without clearing useful context.

## Forms

Reuse native Flux fields, labels, and errors; Laravel validation remains
authoritative. Choose deferred submit vs live updates by interaction need.
Debounce remote search appropriately rather than sending every incidental
keystroke. Sensitive data should not be pushed into URL state.

Keep dirty/saving/saved meaning unambiguous. Autosave is product behavior and
requires authorization if it changes an existing explicit-save contract.
Closing a modal does not by itself reset an edit; define cancel/discard behavior.

## Loading and motion

- Retain last-known valid content for refreshes when safe.
- Use native skeleton composition for initially unknown content.
- Avoid full-page blocking spinners for small actions.
- Keep feedback prompt, animations short, interruptible, and functional.
- Honor reduced motion; no animation tax on repeated keyboard actions.

## Accessibility

Thresholds and target sizes are defined in
[tokens.md](../dashboard-design-system/tokens.md#accessibility).

- Test application composition: tab order, focus return, invalid fields,
  responsive navigation, and overflow content.
- Announce asynchronous outcomes modestly; keep important failures persistent.
- Do not override browser shortcuts or capture typing in inputs.

## Governance

Use the [Flux contract](../dashboard-design-system/flux.md) and the
[composition catalog](components.md). No parallel primitive library or mandatory
wrapper family; avoid speculative interfaces and registries that a UI recipe does
not need. Do not publish or fork components as a default customization step.

A menu, row, bulk action, or palette should express the same domain operation
when it exists in multiple places. Share server-side semantics and authorization;
this does not require a new command framework.

## Perceived performance

Measure the interaction users repeat: input feedback, action completion, list
refresh, overlay opening, navigation, and large-data scrolling. Immediate local
feedback is useful even when completion depends on server latency. Set budgets
for the actual environment rather than promising universal sub-100ms mutations.

## Long-term evolution

Partition heavy data server-side and avoid fetching large graphs for minor
edits. Improve UX debt incrementally. Consider coordinated structural changes
only when the current hierarchy demonstrably no longer serves the product;
do not use maintenance as justification for cosmetic churn.
