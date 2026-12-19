# Do / Don’t

## Do

- Design for daily dashboard/admin work, not marketing.
- Choose the UX pattern before its Flux implementation.
- Use official Flux components before custom controls.
- Keep navigation short, hierarchy clear, and actions near their target.
- Let the main working surface dominate list/queue pages.
- Group by proximity before adding a card or border.
- Preserve theme, behavior, layout, and placement during refinement.
- Identify the real problem, then apply the smallest local correction that solves it.
- Evaluate new capabilities; implement them only when explicitly authorized.

## Don’t

| Don’t                                                    | Why                              |
| -------------------------------------------------------- | -------------------------------- |
| Rebuild an existing shell for visual novelty             | Breaks familiar working paths    |
| Add filters/bulk actions solely to “complete” a redesign | Changes product scope            |
| Large hero titles, gradients, decorative shadows         | Competes with daily work         |
| Card-wrap every dataset and settings subsection          | Adds redundant chrome            |
| Always-visible destructive buttons on every row          | Noise and accidental-action risk |
| Uppercase tracked labels or monospace everywhere         | Weakens readable hierarchy       |
| Badge and icon stacks without information value          | Increases cognitive load         |
| Force component heights, radii, colors, or font          | Competes with Flux styling       |
| Quiet UI by hiding focus or lowering contrast            | Harms accessibility              |
| Invent missing Flux APIs or custom replacements          | Creates unsupported behavior     |

## Visual and behavioral test

The main job should be clear. Ask:

1. Does each container, badge, icon, and emphasis add grouping, information, or action?
2. Does repetition aid comparison, or equalize content with different functions?

Functional repetition is good: uniform tables and equal controls for equal
functions are not defects. Remove meaningless chrome, not conventions; do not
manufacture asymmetry or originality. Use the product skill's
[review workflow](../dashboard-product-design-standard/SKILL.md#agent-workflow)
for evidence and limitations.
