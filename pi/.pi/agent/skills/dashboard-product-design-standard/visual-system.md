# Visual system: hierarchy and professional density

Foundations: [composition roles](../dashboard-design-system/tokens.md),
[typography](../dashboard-design-system/typography.md), and
[native Flux usage](../dashboard-design-system/flux.md).

## Contextual density

Density means relevant information per decision, not smaller controls or more
whitespace by default. Choose by usage frequency, user experience, comparison
needs, error risk, and information needed simultaneously.

| Heuristic | Useful context                                         | Composition aim                                                                   |
| --------- | ------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Compact   | Frequent expert work, tables, simultaneous comparison  | More useful information visible; less redundant chrome                            |
| Medium    | Mixed CRUDs, settings, and forms                       | Balance scanning, explanation, and precision                                      |
| Spacious  | Sustained reading, infrequent or error-sensitive tasks | Separation that aids comprehension and reduces mistakes, not ornamental emptiness |

These are heuristics, not presets or application-wide modes. Different tasks
may need different densities; keep equivalent regions consistent. A complex
form needs legible groups, not maximal row density. Retain Flux's internal
styles/sizing and existing theme; adjust contextual composition, not controls.

**Revealing detail in lists.** Show the information needed to scan, compare,
prioritize, and decide without unnecessary navigation. Hide only secondary information
that is not needed simultaneously, using existing or authorized
[disclosure patterns](interaction.md#progressive-disclosure-patterns). Density follows
the task, not a fixed quota of fields.

## Hierarchy

Establish what should receive attention first: a comparison surface, working
group, or action can be the focus—no hero is required. Distinguish, when useful:

- **Primary work:** information or action needed for the current task.
- **Support:** controls and context that help perform it.
- **Metadata:** related detail that informs without competing.

These are attention roles, not mandatory layout layers. Combine position,
grouping, space, weight, and contrast; promoting something also means reducing
competition around it. Keep essential support and metadata readable/reachable.
Check whether the roles remain distinguishable at a glance, without reading
every label. For text use [typography](../dashboard-design-system/typography.md);
for redundant chrome use [the meaning test](../dashboard-design-system/do-dont.md#visual-and-behavioral-test).

In dense views, build hierarchy with weight and contrast before size. Avoid
oversized titles and section headings; reserve larger sizes for the page title. Do
not fix specific weights: use the levels that Flux components and the existing theme
already express.

## Existing applications

These criteria are not permission to rebuild the shell. First correct the real
problem locally, with the smallest change that solves it. The
[local refinement order](../dashboard-design-system/SKILL.md#local-refinement-order) is an
orientative progression, not a ranking. Restructure only for a demonstrated usability
problem and within authorized scope.

Element composition: [components.md](components.md).
