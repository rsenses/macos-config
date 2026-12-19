# Interaction design

Apply these patterns to existing or explicitly authorized behavior. Identify gaps
as proposals rather than adding shortcuts, selection, overlays, or new states (see
[SKILL.md](SKILL.md)). Use native Flux behavior before custom interaction machinery.

## Principles

1. **Act where you are** — change properties without leaving the list when possible.
2. **Same verbs everywhere** — status/assignee/priority actions identical from row, peek, page, bulk bar, context menu, palette. Explain unavailable actions; do not silently no-op.
3. **Highlight ≠ select** — keyboard focus/highlight enables action; explicit selection enables multi-act.
4. **Overlays are rented attention** — modal focus stays contained; dismissal,
   Esc, and focus return follow the appropriate native Flux pattern.
5. **Preview before commit to navigation** — peek/quicklook patterns for triage.
6. **Keyboard paths first, pointer complete** — every action is reachable by pointer; shortcuts accelerate and never replace a visible path.

## Tables & lists

- Rows are the atomic record unit; title links and controls must not conflict
  with whole-row interactions.
- Choose column order by the comparison task; use [table defaults](components.md),
  not a universal sequence.
- Bound long lists with server pagination by default; consider virtualization
  only when justified. Keep rendering stable to avoid scroll jumps.
- Hover reveals secondary affordances (checkbox, drag) without shifting layout.
- Empty states explain the next action, not a witty dead-end.

## Boards & timelines

- Boards: columns = primary workflow state; drag is sugar over the same state mutation as keyboard.
- Timelines: denser; prioritize legibility of dates and ownership over ornamental swimlanes.
- Display options (grouping, ordering, layout) are view-level, keyboard-reachable, and saved with views.

## Forms

- Prefer **property editors** for independent reversible fields; use a coherent
  form when related fields must be validated and saved together.
- Create flows: minimal required fields; defaults for the rest; expand on demand.
- Validate inline; don’t clear user input on error.
- Autofocus is a heuristic when immediate entry helps, not if it skips context or
  disrupts focus. Preserve safe Enter behavior and existing create-and-continue shortcuts.

## Contextual surfaces

| Pattern                        | Use when                                                 | Avoid when                               |
| ------------------------------ | -------------------------------------------------------- | ---------------------------------------- |
| **Peek / quicklook**           | Scanning details while keeping list position             | Deep editing sessions                    |
| **Split view**                 | Review queues (inbox, triage, support)                   | Tiny viewports without collapse strategy |
| **Flux modal flyout**          | Temporary contextual edit keeping page context           | Tasks needing full canvas                |
| **Flux modal**                 | Destructive confirm, short bounded form, blocking choice | Routine independent property edits       |
| **Flux responsive navigation** | Application destinations on small screens                | Temporary record editors                 |

## Quick actions & context menus

- Where context menus exist or are authorized, compose `flux:context` +
  `flux:menu` for target/selection actions; verify supported triggers rather than
  assuming every pointer gesture is available.
- Always mirror accelerators in the menu.
- Group: open · mutate fields · copy/share · destructive.
- Never hide the only path to a critical action exclusively in a context menu—pointer users need a visible path too.

## Hover interactions

- Hover may reveal, highlight, or preview—never be the **only** way to discover an essential action.
- Use `flux:tooltip` for truncated text and shortcut hints on hover/focus.
- Preserve native timing unless an authorized usability need warrants adjustment;
  do not use a tooltip as the sole accessible name.

## Selection model

Evaluate these modes against the existing/authorized workflow; not every table
needs keyboard highlight, range selection, or bulk operations.

| Mode         | How                                                            | Purpose                                  |
| ------------ | -------------------------------------------------------------- | ---------------------------------------- |
| Highlight    | Hover or ↑/↓ / j/k                                             | Single-item keyboard actions             |
| Select       | `x`, shift-click, checkbox                                     | Multi-item membership                    |
| Range select | Shift+move                                                     | Contiguous bulk                          |
| Select all   | Labelled selection control; scoped shortcut only if authorized | State current-page vs all-matching scope |
| Clear        | Esc                                                            | Exit multi mode                          |

Bulk bar appears on selection with the **same field mutations** as single-item shortcuts.

## Keyboard navigation

- Global **goto chords** for destinations (two-key sequences with a short timeout).
- **Mnemonic single keys** for field edits when a row is highlighted and focus is not in an input.
- **Modifiers** for approved global concerns (palette, shortcut help, scoped search).
- Make existing shortcuts discoverable; a new shortcut-help surface is separate scope.
- Do **not** steal keys while focus is in text inputs, contenteditable, or selects.
- Sequential shortcuts need visible or audible failure modes only if chords are ambiguous—prefer forgiving timeouts.
- Preserve semantic landmarks and keyboard access. Use native Flux keyboard
  behavior first; do not give ordinary data tables listbox roles or rebuild
  roving focus without a justified interaction contract.

## Focus management

- Opening overlay → focus primary input or first actionable item.
- Closing overlay → restore previously focused element.
- Route changes → focus main landmark or view title, not random chrome.
- Focus rings must be visible; never `outline: none` without a replacement.

## Inline & contextual editing

- Click label/value → editor in place.
- Esc cancels; Enter commits (for single-line); blur commits if changes are safe/optimistic.
- Rich text: explicit save or debounced autosave with clear dirty/saved state—avoid ambiguous dual modes.

## Optimistic updates

When optimistic feedback is allowed, see [engineering.md](engineering.md#truth-and-feedback).

- On rejection: preserve input/context, reconcile any optimistic state, and show
  actionable feedback. Use a Flux toast only for suitably brief feedback;
  important failures remain available.
- Destructive actions: confirm first **or** soft-delete with undo window—pick one and be consistent.

## Progressive disclosure patterns

- **Peek**: for authorized review workflows, choose a contextual modal flyout or
  split composition with a clear full-detail path. Optional shortcuts must not
  interfere with typing or native control behavior.
- **Expand row / nested**: for short subordinate lists only.
- **“More properties”**: collapse rare fields on create.
