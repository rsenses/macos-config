# Examples: refinement versus authorized change

Short cases showing where a visual refinement ends and an authorized change begins.
Blade recipes are in [components.md](components.md).

## 1. Catalog table

**Before:** large title with a repeated subtitle; table nested in a padded card; six
colored badges per row; red destructive controls compete with record identity.

**Refinement:** remove redundant chrome, align existing columns, separate identity
from metadata, and keep every working path. Use Flux table, button, and badge
components without a new theme or row height.

**Only if authorized:** move secondary actions into a Flux dropdown menu, add search
or filters, or add selection and bulk actions. Preserve action meaning and
confirmations.

## 2. Issue list

**Before:** description, tags, avatars, and dates carry equal weight.

**Refinement:** emphasize identity, title, and critical properties; de-emphasize
supporting data without deleting it. Keep details reachable.

**Only if authorized:** peek or split view, following
[interaction.md](interaction.md#contextual-surfaces).

## 3. Settings people page

**Before:** repeated profile cards make roles and last activity hard to compare.

**Refinement:** improve alignment, spacing, and emphasis within the existing structure.

**Only if authorized:** a Flux table for cross-person comparison, with role editing
through a Flux select. Bulk role changes are a separate capability.

## 4. Complex form

**Before:** twelve fields in equal cards; required inputs and dependencies unclear.

**Refinement:** group by meaning, keep field behavior, and improve labels, helpers,
errors, and reading width with Flux field composition. Keep the existing save and
cancel contract.

**New flow, if authorized:** a modal for a short bounded task, a flyout for
contextual temporary work, or a full page for dependent multi-section work. Do not
choose a wizard or modal only to make the form look simpler.

## 5. Review queue

**Before:** each item opens a full page, and the list context is lost.

**Proposal:** a split view or modal flyout could reduce context switches. Do not
introduce it silently. If approved, keep list position, focus return, a full-detail
path, and the same action semantics for keyboard and pointer.
