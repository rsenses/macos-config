# Composition tokens and rhythm

These are roles and contextual guidelines, not a competing component theme.
Preserve the application's existing visual language. Do not copy a fixed
palette, font, light-only scheme, component radius, or internal height.

## Semantic roles

| Role           | Composition use                                                      |
| -------------- | -------------------------------------------------------------------- |
| Canvas         | Quiet background for daily work                                      |
| Main text      | Readable identities, values, and decisions                           |
| Secondary text | Supporting context without competing with primary data               |
| Metadata       | IDs, timestamps, helpers; still legible and contrast-compliant       |
| Boundaries     | Separate meaningfully different regions, not every element           |
| Accent         | Established emphasis, used sparingly                                 |
| Status         | Consistent meaning, always paired with text or another non-color cue |
| Focus          | Visible in every supported appearance mode                           |

Use Flux's native theme for components and the application's existing semantic
tokens for surrounding layout. Avoid one-off colors, duplicate gray scales,
and a second set of aliases for controls. For authorized theme changes, follow
[Flux theming](https://fluxui.dev/docs/theming).

## Color meaning

Color communicates state, action, selection, and feedback. Do not color-code
scores, grades, or magnitudes with traffic-light scales unless the domain defines
real thresholds; use position, weight, or one neutral tone instead. Follow
established domain conventions where they exist.

## Spacing

Distance within a semantic unit should be smaller than distance between units.
Group by meaning before adding containers. Use the spacing steps Tailwind already
provides and the existing shell's gutters; avoid arbitrary values unless they match
an existing measure. Functionally equivalent elements (sibling panels, table rows,
toolbar groups, section headers) share spacing and surface treatment; a visible
difference must reflect a difference in function. Do not chase minimum gaps.

- Label, field, help, and error should read as one unit, never belong visually
  to the neighboring field. Let Flux manage the field's internal spacing.
- Keep related controls within a toolbar group closer than separate groups.
- Keep metadata near its record/value; give distinct sections enough separation
  to read as groups. Alignment and vertical rhythm should reinforce those ties.

These are visual relationships, not fixed numbers or internal Flux overrides.

## Width and alignment

- Tables/list pages use available content width for scanning and comparison.
- Constrain reading and form regions; do not spread short inputs across a huge
  viewport simply because there is space.
- Use grid/flex for related fields, responsive stacking for small screens.
- Align titles, toolbars, columns, and form edges deliberately.
- Prefer native horizontal overflow for wide tables; keep essential identity
  and actions reachable.
- Avoid nested scrolling unless a queue or persistent context truly needs it.

## Surfaces and motion

Flat, quiet composition is the default. Boundaries should communicate grouping,
not decorate. To separate regions, prefer, as a contextual choice rather than a
fixed sequence: spacing, a subtle tonal shift between existing surface tokens, a
hairline divider, then a bordered container. Content, semantic relationship, and
existing conventions decide. Do not introduce new colors or shadows for separation,
blanket-wrap datasets in cards, add card glow, gratuitous gradients, or decorative
shadows. Preserve Flux's internal surface and overlay styles.

Keep motion short, functional, and interruptible; do not animate every row
transition. Honor reduced motion and avoid delaying repeated actions.

## Accessibility

Apply the WCAG 2.2 AA criteria that match each case, in every supported appearance
mode. Text, metadata, helpers, and placeholders meet 4.5:1 contrast, or 3:1 for large
text (18 pt, or 14 pt bold). Meaningful UI components, states, and focus indicators
meet 3:1 contrast. Pointer targets are at least 24×24 CSS px, unless an exception
applies: undersized targets spaced so that a 24 CSS px diameter circle centered on
each target's bounding box does not intersect another target or the circle of another
undersized target; an equivalent control on the same page that meets this criterion;
a target in a sentence or constrained by the line-height of non-target text; a size
determined by the user agent and not modified by the author; or a presentation that
is essential or legally required for the information conveyed. Density does not waive
them. If a supported Flux size falls short, choose another supported size or composition,
or report it; never override Flux internals to reach a size. Preserve Flux focus
indicators and test keyboard access; do not globally replace component focus styles
or remove outlines to make the UI quieter. If a theme fails, report it; do not change
the theme without authorization.
