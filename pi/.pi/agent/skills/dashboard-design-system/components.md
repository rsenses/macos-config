# Presentation of native Flux components

For pattern selection and Blade recipes, read the sibling product skill's
[composition catalog](../dashboard-product-design-standard/components.md). Flux owns internal styles; apply these criteria to composition.

## Surfaces

| Region          | Design criterion                                                    |
| --------------- | ------------------------------------------------------------------- |
| Page            | Quiet working canvas, consistent with the existing theme            |
| Navigation      | Compact destinations; active location clear, not decorative         |
| Panel           | Boundary only when it communicates a genuine grouping               |
| Primary dataset | Direct working surface, not nested padded cards                     |
| Toolbar         | Proximity to the data it affects; wrap without losing relationships |

## Actions

Use `flux:button` with the documented intent variants in [flux.md](flux.md).
Keep primary actions distinct from secondary and destructive actions.
Use plain sentence-case labels. Group row actions with `flux:dropdown` +
`flux:menu`; preserve a visible path to essential actions.

## Fields and choices

Use Flux inputs, selects, and choice controls with their built-in labels and errors.
Choose the control by option count and commit behavior, not appearance (see the
[product catalog](../dashboard-product-design-standard/components.md)). Leave internal
dimensions to Flux.

## Status and tables

Status color must have a text equivalent. Counts should not compete with record identity.

Use `flux:table.*` for structured comparison; follow the product skill's
[table composition](../dashboard-product-design-standard/components.md) for
contextual column order and presentation, rather than recreating the control.

## Overlays

Choose overlay composition from the [product catalog](../dashboard-product-design-standard/components.md).
Responsive navigation belongs to Flux's layout components, not a generic modal
replacement. Preserve focus, dismissal, and unsaved-input behavior.

## Density and review

Apply [contextual density](../dashboard-product-design-standard/visual-system.md#contextual-density)
and the [review workflow](../dashboard-product-design-standard/SKILL.md#agent-workflow).
Retain documented Flux sizing; check both appearance modes supported by the app.
