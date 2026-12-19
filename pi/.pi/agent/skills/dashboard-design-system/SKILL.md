---
name: dashboard-design-system
description: "Use when styling or visually reviewing Laravel, Livewire, and FluxUI dashboards, admin apps, SaaS, or internal tools, especially typography, spacing, alignment, contrast, density, and native component composition. Also use dashboard-product-design-standard for navigation, page patterns, and interactions. Not for marketing or landing pages."
---

# Dashboard Design System

Composition foundations for professional applications used for hours each day.
Aim for the clarity of Linear, GitHub, Stripe, and similar B2B tools—not their
branding. Preserve product design principles independently of the component API.

For navigation, page patterns, and interactions, also apply
`dashboard-product-design-standard`.

## How to read the rules

- **Invariants** are requirements: Flux first, accessibility, and no new functionality
  or changed behavior without authorization. Flux styles components; the app owns
  layout and spacing. See [flux.md](flux.md) before considering custom controls.
- **Principles** guide decisions: clarity, hierarchy, proximity, consistency, and
  local refinement before redesign. Preserve layout and placement unless a clear
  usability problem warrants a change within authorized scope.
- **Defaults / heuristics** are contextual starting points, not requirements.
  Heroicons is the default; use official Flux Lucide imports when better suited,
  retaining semantic and visual consistency.

## Agent workflow

Ordinary visual decisions belong to the agent; do not ask merely because several
reasonable solutions exist. Consult the user when relevant requirements are missing,
behavior may change, or a significant change is not authorized.

1. Confirm scope (new design or refinement). Inspect the existing layout, theme,
   behavior, installed Flux version, and authorized work. Identify the user task
   before choosing a component.
2. Apply [visual hierarchy and density](../dashboard-product-design-standard/visual-system.md),
   [spacing](tokens.md), and [typography](typography.md) within the existing theme.
3. Verify APIs in [flux.md](flux.md) and compose per [components.md](components.md).
   Ask about unresolved equivalents or custom reusable controls before implementation.
4. Review with [do-dont.md](do-dont.md) and adjacent pages, using the product skill's
   [review workflow](../dashboard-product-design-standard/SKILL.md#agent-workflow).
   Report implemented refinements separately from proposals.

## Local refinement order

This sequence is an orientative progression from least to most intervention, not a
ranking of importance. Identify the real problem first, then apply the smallest
correction that solves it; spacing does not have to come before hierarchy.

Spacing → alignment → hierarchy → consistency → grouping → contextual sizes → contrast → density

Keep action location and meaning stable. A local fix is preferable to a new shell
when it solves the problem.

## Resources

Read on demand:

- [tokens.md](tokens.md) — spacing, color meaning, surfaces, accessibility thresholds
- [typography.md](typography.md) — text roles and emphasis
- [flux.md](flux.md) — native component contract; check before using or changing a component
- [components.md](components.md) — presentation of Flux composition
- [do-dont.md](do-dont.md) — final visual test during review
