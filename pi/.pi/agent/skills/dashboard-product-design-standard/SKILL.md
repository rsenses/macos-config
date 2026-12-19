---
name: dashboard-product-design-standard
description: "Use when designing, building, or reviewing navigation, information architecture, page patterns, workflows, tables, forms, filters, CRUDs, or settings in Laravel, Blade, Livewire, and FluxUI applications. Also use dashboard-design-system for visual foundations. Not for marketing or landing pages."
---

# Dashboard Product Design Standard

Product criteria for software used repeatedly throughout the day. Aim for
Linear-class clarity and speed, not a copied brand or a rigid shell.

Foundations: sibling skill `dashboard-design-system`.

## How to read the rules

- **Invariants** are requirements: use official Flux components, including Pro,
  before custom substitutes; preserve accessibility and existing behavior.
  New functionality or behavior changes require explicit authorization.
  Flux owns component styles; the app owns layout and spacing.
- **Principles** guide decisions: UX before components, clear hierarchy, actions
  near their object, consistency, and local refinement before restructuring.
  Preserve layout and placement unless a clear usability problem warrants an
  authorized change. Evaluate missing capabilities; do not invent stubs.
- **Defaults / heuristics** are contextual starting points, not obligations.
  Laravel/Livewire is the normal source of truth; optimistic feedback is optional,
  simple, and reversible. Follow existing patterns when they serve the task.

## When to apply

Dashboards, administration, billing, support, CMS, internal tools, developer
portals, CRUDs, workflow monitors, and complex settings/forms.
Do not use for landing pages, marketing, or experimental decorative interfaces.

## Agent workflow

Ordinary visual decisions belong to the agent; do not ask merely because several
reasonable solutions exist. Consult the user when relevant requirements are missing,
behavior may change, or a significant change is not authorized.

1. Establish existing behavior and authorized scope. Infer from context, where
   relevant, the user role, usage frequency, dominant task, scan/comparison needs,
   main action, and cost of error. Ask only when missing information materially
   affects a decision; no mandatory questionnaire.
2. Inspect the existing shell, theme, navigation, data, and installed versions.
   Use local refinement unless a demonstrated problem needs more.
3. Classify the screen using [page-features.md](page-features.md). Assess relevant
   capabilities; do not treat the matrix as permission to add them.
4. Use [information architecture](information-architecture.md) and
   [hierarchy/density](visual-system.md) to support the task.
5. Compose verified Flux components per [components.md](components.md).
   Check official APIs; ask about unresolved component availability or custom
   reusable controls, not ordinary visual alternatives.
6. Preserve interaction contracts using [interaction.md](interaction.md) and
   [engineering.md](engineering.md).
7. For relevant visual changes, inspect the rendered UI using an available browser,
   screenshot, or reasonable equivalent; check real data, narrow layouts, and
   applicable existing states/keyboard paths. If only code was reviewed, state
   that limitation. Each finding names the problem, affected task, user cost,
   and smallest local correction—not personal taste. Separate changes from proposals.

## Stack context

| Layer       | Default                                                                          |
| ----------- | -------------------------------------------------------------------------------- |
| Application | Laravel + Blade + Livewire                                                       |
| Components  | FluxUI, including Flux Pro                                                       |
| Layout      | Tailwind contextual utilities                                                    |
| Icons       | [Contextual defaults](../dashboard-design-system/SKILL.md#how-to-read-the-rules) |
| Reuse       | Composition and existing application conventions, no mandatory wrapper family    |

This is design guidance, not an architecture prescription or installation guide.

## Quality checklist

- [ ] [Hierarchy and density](visual-system.md) support the task, not decorative chrome.
- [ ] Layout and placement changes are justified; behavior/features changed only with authorization.
- [ ] Actions stay near their target with understandable consequences.
- [ ] Existing states and keyboard paths remain usable; text, targets, focus, and contrast are accessible.
- [ ] Native Flux APIs and availability were verified; no competing theme or unnecessary custom controls.
- [ ] [Meaningful chrome](../dashboard-design-system/do-dont.md#visual-and-behavioral-test) was checked.
- [ ] Visual evidence or code-only limitations are reported; findings identify user cost and a local correction.

## Resources

Read on demand:

- [components.md](components.md) — choosing and composing Flux patterns (forms, tables, overlays, filters)
- [page-features.md](page-features.md) — classifying a screen and judging which capabilities are in scope
- [visual-system.md](visual-system.md) — density, hierarchy, and region emphasis
- [information-architecture.md](information-architecture.md) — shell, navigation, search, filters, settings
- [interaction.md](interaction.md) — behavior of tables, forms, overlays, keyboard, and selection
- [engineering.md](engineering.md) — feedback, loading, validation, and state contracts
- [examples.md](examples.md) — separating a refinement from a proposal
