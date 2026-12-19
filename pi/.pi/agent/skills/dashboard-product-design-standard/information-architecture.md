# Information architecture

## Scope

Conditional patterns for existing or explicitly authorized workflows (see
[SKILL.md](SKILL.md)). Apply only the hierarchy relevant to the domain; do not
force a project or work-item model.

## Shell anatomy

Compose native Flux layout/navigation per [components.md](components.md) when
shell work is authorized. Separate roles clearly:

| Region                                                | Owns                                                                     | Does not own                                   |
| ----------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------- |
| **Sidebar** (Flux navigation)                         | Destinations: short labels, useful icons/indicators, contextual grouping | Long descriptions, filters, record fields      |
| **Mobile nav** (Flux responsive navigation)           | Same compact destinations                                                | A second IA                                    |
| **View header**                                       | Purpose and contextual action hierarchy                                  | Brochure subtitles, equally emphasized actions |
| **Main canvas**                                       | Main working surface; operational stats where relevant                   | Card-wrapping the primary dataset              |
| **Context panel**                                     | Metadata, properties, activity for the focused entity                    | Primary navigation                             |
| **Overlays** (Flux modal/flyout/dropdown composition) | Commands, previews, confirmations                                        | Permanent structure                            |

Users should feel hierarchy after a minute of use even if they cannot name it.
Avoid marketing “card dashboards.” Preserve a header-based navigation layout
when it serves the application; a sidebar is not universally required.

## Navigation hierarchy

1. **Workspace / org** — rare switches
2. **Team or partition** — primary membership boundary
3. **Collection views** — inbox, active, backlog, custom views
4. **Entity** — the record
5. **Sub-resources** — comments, attachments, history

Where shortcuts are in scope, goto chords can reduce deep-menu traversal for
power users. Keep common pointer paths shallow and preserve browser shortcuts.

## Page hierarchy

- **Queue pages** (inbox, triage, notifications): optimize scan + act + next.
- **Work lists** (filtered collections): optimize sorting, grouping, bulk.
- **Entity pages**: optimize reading, commenting, deep edit.
- **Plan pages** (roadmaps, timelines): optimize orientation across many entities.
- **Settings**: optimize findability; use tables for people/resources, not nested maze forms.

## Resource hierarchy

Model the object graph with the fewest levels the domain needs. Higher-level
groupings give meaning and direction; they must not duplicate lists. Avoid parallel
taxonomies for the same concept (three ways to mean “priority”). Ownership and status
models are domain decisions, not visual defaults.

## Sidebar organization

- Prefer meaningful icons and short labels (+ useful counts), not subtitle stacks.
  These are contextual defaults; preserve useful, accessible existing conventions
  and functional indicators. Follow the
  [icon default](../dashboard-design-system/SKILL.md#how-to-read-the-rules).
- Order groups by **daily operator frequency** (e.g. Inbox/Workflows before Settings).
- Keep primary destinations scannable; their number depends on task and familiarity.
  Group infrequent destinations when it helps, rather than enforcing a numeric cap.
- Unread: a calm count badge is a contextual default; retain indicators with
  functional value.
- Active state: make the current destination clear using native Flux treatment or
  useful, accessible existing conventions; no single visual treatment is required.

## Settings organization

- Split **account** vs **workspace/team** vs **integration** clearly.
- Evaluate searchable settings and palette entry points for large settings areas;
  do not add them without authorization.
- Prefer tables for people/resources when comparison matters; assess filtering
  separately rather than making it obligatory.
- Progressive complexity: defaults first; advanced sections collapsed.

## Search organization

For large applications with authorized search work, consider **layered search**
rather than one overloaded box. Do not require every layer:

| Layer            | Trigger pattern                                   | Behavior                                                        |
| ---------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| Workspace search | `/` or sidebar                                    | Relevant searchable content according to the domain and task    |
| Find-in-view     | Visible scoped search or non-conflicting shortcut | Ephemeral title/id filter of the current list/board; Esc clears |
| Recents / open   | goto chord (e.g. open → issues)                   | Resume; partial title/id                                        |
| Command palette  | Cmd/Ctrl-K                                        | Actions + navigation + entities; optional type prefixes         |

Search relevance and ranking depend on the domain and task. Preserve existing
search behavior unless changes are explicitly authorized.

Inline filter tokens (e.g. @assignee) may help expert workflows when authorized
and backed by real filters; do not require a new query language.

Search should highlight matched terms in titles. Cap result sets sanely; allow re-sort (relevance, updated, created).

## Filtering strategy

- Keep filters near the working surface. Preserve existing placement during
  refinement; use a composable formula only when operator complexity warrants it.
- Consider include/exclude, any/all, and field-specific operators only when the
  domain needs their complexity and they are in scope.
- When saved views exist, distinguish durable views from ephemeral ad-hoc filters.
- URL should reflect active filters for shareability.
- Preserve established default filters. Propose excluding “not ready” states only
  where domain semantics justify it; do not silently hide records.

## Command palette behavior

Use a palette when the number of actions or entities is larger than menus and
navigation can hold clearly. Avoid it when the app has few actions and a shallow
structure, because it would only duplicate existing paths. Without ranking discipline
it becomes a junk drawer.

Once those criteria are met and a palette is authorized, use `flux:command` in a
modal as a searchable index; it need not replace every navigation or search path:

- Opens instantly; input focused; focus trapped
- Mixed results: recent, entities, commands
- Shows keyboard accelerators beside commands
- Arrow navigate; Enter run; Esc close; restore prior focus
- Optional preview/peek when safe and in scope
- Inline creation only when functionally needed and authorized

## Breadcrumbs & deep linking

- Breadcrumbs for deep entity hierarchies; omit when the view header already states location.
- Preserve existing deep links; consider URL state for entities, views, filters,
  and tabs when useful and safe. Do not encode sensitive form data.
- Prefer shareable links that do not grant access implicitly—authz remains server-side.
- A link to an explicit entity set may help collaborative working sets when
  authorized; it must not bypass per-record access checks.

## Entity relationships in UI

- Show relationship chips sparingly in lists; expose relevant relationships on
  entity pages. A full graph is optional, not a required new visualization.
- Bidirectional links should be obvious (blocking, parent, related).
- Don’t force users to remember ids—surface titles with ids as secondary.
