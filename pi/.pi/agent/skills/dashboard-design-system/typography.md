# Typography for professional applications

Keep the application's existing font or Flux's normal setup. Do not require a
specific font family. Use a small, consistent type scale rather than a new
display treatment per page.

## Roles

| Role               | Guidance                                                      |
| ------------------ | ------------------------------------------------------------- |
| Page title         | Clear contextual heading, not an oversized marketing hero     |
| Section heading    | Distinguish a meaningful group with weight and spacing        |
| Body / controls    | Readable throughout long work sessions; retain Flux sizing    |
| Navigation         | Short labels, consistent weight, no subtitle under every item |
| Table header       | Clear and quiet, not uppercase tracked labels everywhere      |
| Table data         | Easy to scan; distinguish identity from supporting metadata   |
| Metadata / helpers | Smaller only when still readable and contrast-compliant       |
| Metrics            | Stronger emphasis only for operationally useful values        |

Use `flux:heading` and `flux:text` for native text presentation where appropriate;
keep semantic heading levels correct using the documented API.

## Rules

- Sans for most application text; mono only where IDs, code, or alignment benefit.
- Use tabular numerals for numeric comparison; align comparable values.
- Build emphasis with weight and contrast before size; see [visual hierarchy](../dashboard-product-design-standard/visual-system.md#hierarchy).
- Never override every Flux field to force a tiny or monospace style.
- Use labels rather than placeholders as the sole field instruction.
- Truncate only when the full value remains available through a suitable detail
  path or `flux:tooltip` on hover/focus. Do not conceal essential information.
- Values and metadata favor scanning; instructions, descriptions, and errors
  need sustained readability. Match line-height and width to the content;
  allow wrapping that preserves associations, not a universal one-line rule.
  Retain Flux and the existing system's base styling.
