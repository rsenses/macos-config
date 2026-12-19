# FluxUI composition for complex applications

Choose the UX pattern before its implementation. Use official Flux components,
including Pro, before recreating controls. Compose existing pieces before adding
abstractions. No mandatory application-specific wrapper family.

These recipes apply to existing or explicitly authorized capabilities (see the
invariants in [SKILL.md](SKILL.md)). Contract: [Flux usage](../dashboard-design-system/flux.md).

Examples illustrate composition, not complete features. Properties, routes,
queries, and actions must come from the target application. Check installed
versions and the linked official component references before copying an API.

## 1. Shell and navigation

For new navigation or an authorized shell change, use the
[Flux sidebar layout](https://fluxui.dev/layouts/sidebar). Use its documented
`flux:sidebar`, `flux:main`, documented navigation composition, and responsive
collapse behavior. Keep main
content, header, and sidebar relationships as the layout expects; do not rebuild
mobile navigation with a generic overlay.

- Destinations, grouping, and labels follow the [sidebar organization](information-architecture.md#sidebar-organization).
- Preserve an existing header-based layout if it serves the workflow.
- Follow [icon defaults](../dashboard-design-system/SKILL.md#how-to-read-the-rules);
  avoid redundant icons on already clear labelled actions.

Use [breadcrumbs](https://fluxui.dev/components/breadcrumbs) for meaningful deep
hierarchies, not to repeat an already obvious location:

```blade
<flux:breadcrumbs>
    <flux:breadcrumbs.item href="{{ route('projects.index') }}">Projects</flux:breadcrumbs.item>
    <flux:breadcrumbs.item>{{ $project->name }}</flux:breadcrumbs.item>
</flux:breadcrumbs>
```

## 2. Header, toolbars, and actions

Use a compact title, useful context, and normally one primary action per working
context—not a screen-wide quota. Apply [hierarchy](visual-system.md#hierarchy);
let content determine width/wrapping, without forcing title or control heights.

Choose button variants by intent ([flux.md](../dashboard-design-system/flux.md#intent-before-styling)).
Supported `sm` sizing can serve dense toolbars; icon-only actions need an accessible name.

Keep toolbar groups adjacent to the dataset they affect. Search narrows records,
filters constrain properties, sort changes order: make their scope clear.

```blade
<div class="flex flex-wrap items-end gap-3">
    <flux:input
        wire:model.live.debounce.300ms="search"
        label="Search customers"
        icon="magnifying-glass"
        class="w-full sm:max-w-xs"
    />
    <flux:select wire:model.live="status" label="Status" class="w-full sm:w-48">
        <flux:select.option value="">All statuses</flux:select.option>
        <flux:select.option value="active">Active</flux:select.option>
        <flux:select.option value="archived">Archived</flux:select.option>
    </flux:select>
    <flux:button wire:click="clearFilters" variant="subtle">Clear filters</flux:button>
</div>
```

This assumes search/filter properties, query behavior, and reset action already
exist or are authorized. Debounce is contextual, not a universal latency rule.

## 3. Choosing fields and selects

| User need                             | Native pattern                         | Design criterion                                    |
| ------------------------------------- | -------------------------------------- | --------------------------------------------------- |
| Short / long text                     | `flux:input` / `flux:textarea`         | Label, useful helper, preserve input on error       |
| Independent choices or staged boolean | `flux:checkbox`, `flux:checkbox.group` | Selection does not imply immediate persistence      |
| One of a few visible choices          | `flux:radio.group` + `flux:radio`      | Useful when comparing alternatives matters          |
| Toggle setting                        | `flux:switch`                          | Make immediate vs form-save behavior explicit       |
| Few options                           | `flux:select` + `flux:select.option`   | Avoid unnecessary searching                         |
| Many options                          | Searchable listbox or combobox select  | Choose dropdown search vs an editable query by task |
| Multiple options                      | Multiple listbox select                | Show selected membership clearly                    |
| Options with metadata                 | Listbox options composed as documented | Metadata should disambiguate, not clutter           |
| Calendar selection / range            | Date picker                            | Date context matters; avoid handwritten calendars   |
| Attachments                           | File upload                            | Visible constraints, progress, removal, errors      |

See [input](https://fluxui.dev/components/input),
[textarea](https://fluxui.dev/components/textarea),
[checkbox](https://fluxui.dev/components/checkbox),
[radio](https://fluxui.dev/components/radio),
[switch](https://fluxui.dev/components/switch), and
[select](https://fluxui.dev/components/select).

For example, many selectable memberships can use:

```blade
<flux:select wire:model="teamIds" label="Teams" variant="listbox" searchable multiple>
    @foreach ($teams as $team)
        <flux:select.option :value="$team->id">{{ $team->name }}</flux:select.option>
    @endforeach
</flux:select>
```

Do not offer creation of options unless the domain needs it and the action is
authorized. For remote search, verify the documented filtering/input composition;
retain selected labels and bound result sets. Do not load an entire large corpus
solely to make a client-side picker.

## 4. Filters and anchored content

Use selects for simple property filters. For a compact set of checkable menu
options, use [dropdown](https://fluxui.dev/components/dropdown) with
`flux:menu.checkbox` or `flux:menu.radio.group`. For a richer anchored filter
editor, compose `flux:dropdown` + [popover](https://fluxui.dev/components/popover)
with Flux fields. A menu is for actions/options; a popover hosts richer content.
Do not convert an ordinary filter into a blocking modal without a reason.

Show active constraints and a clear reset path where these capabilities exist.
Saved views, include/exclude operators, and query tokens are advanced domain
features—not automatic additions. Preserve established URL state.

## 5. Tables, selection, and pagination

Use [Flux table](https://fluxui.dev/components/table) for structured comparison.
Identity → critical properties → people/time → actions is a starting point;
reorder when the comparison task benefits.
Use readable metadata, aligned numbers, consistent formatting, and only useful
status badges. Prefer title links over a whole clickable row containing controls.

```blade
<flux:table :paginate="$orders">
    <flux:table.columns>
        <flux:table.column>Order</flux:table.column>
        <flux:table.column>Status</flux:table.column>
        <flux:table.column align="end">Total</flux:table.column>
        <flux:table.column>Actions</flux:table.column>
    </flux:table.columns>
    <flux:table.rows>
        @foreach ($orders as $order)
            <flux:table.row :key="$order->id">
                <flux:table.cell>
                    <flux:link href="{{ route('orders.show', $order) }}">{{ $order->number }}</flux:link>
                </flux:table.cell>
                <flux:table.cell>{{ $order->status_label }}</flux:table.cell>
                <flux:table.cell align="end">{{ $order->formatted_total }}</flux:table.cell>
                <flux:table.cell>
                    <flux:dropdown>
                        <flux:button variant="ghost" size="sm" icon="ellipsis-horizontal"
                            aria-label="Actions for order {{ $order->number }}" />
                        <flux:menu>
                            <flux:menu.item wire:click="openArchiveConfirmation({{ $order->id }})">
                                Archive
                            </flux:menu.item>
                        </flux:menu>
                    </flux:dropdown>
                </flux:table.cell>
            </flux:table.row>
        @endforeach
    </flux:table.rows>
</flux:table>
```

The confirmation action must target the actual record and preserve server-side
authorization. Sorting uses documented column props and Livewire actions; the
server validates allowable sort fields. Flux renders the surface, not the query.

When selection is in scope, compose a leading `flux:checkbox` column and a labelled
header checkbox, checking the documented indeterminate API. Scope, persistence, and
bulk semantics follow the [selection contract](page-features.md#selection-contract).

Use table-integrated pagination above or standalone
[pagination](https://fluxui.dev/components/pagination):

```blade
<flux:pagination :paginator="$orders" />
```

Do not use both pagination surfaces for the same table. Choose bounded server
pagination by default for large datasets. Native horizontal scrolling is layout;
virtualization is a separate, justified decision, not a default custom component.

## 6. Forms and settings

Structure forms by meaning and [semantic proximity](../dashboard-design-system/tokens.md#spacing),
not a decorative grid. Related fields may share a row; dependent fields and
long help/error content usually benefit from single-column reading.

Use concise Flux label/error props or
[field composition](https://fluxui.dev/components/field) when extra control is
needed. Do not duplicate validation markup already provided by the component.

```blade
<form wire:submit="save" class="max-w-2xl space-y-6">
    <section class="space-y-4" aria-labelledby="billing-heading">
        <flux:heading id="billing-heading" level="2">Billing details</flux:heading>
        <flux:input wire:model="company" label="Company" />
        <flux:input wire:model="billingEmail" type="email" label="Billing email" />
    </section>
    <div class="flex justify-end gap-2">
        <flux:button type="submit" variant="primary">Save changes</flux:button>
    </div>
</form>
```

Do not hide errors inside collapsed sections.

Use headings and spacing before cards; use an official
[card](https://fluxui.dev/components/card) only for a genuine bounded panel.
Keep dangerous actions separate and describe their consequences.

Use [tabs](https://fluxui.dev/components/tabs) for peer sections in the same
context, not ordered steps or essential fields that must be compared at once.
For local panels compose `flux:tab.group`, `flux:tabs`, `flux:tab`, and matching
`flux:tab.panel`. For page navigation use the documented link behavior.
Keep existing selected-tab URLs and unsaved changes safe.

## 7. Dates, files, and calendars

Use [date picker](https://fluxui.dev/components/date-picker) for date/range input;
use [calendar](https://fluxui.dev/components/calendar) when persistent date
orientation is part of the task. A calendar is not automatically a scheduling
system. State timezone, inclusive range semantics, and format where meaningful.

```blade
<flux:date-picker wire:model="period" mode="range" />
```

Use [file upload](https://fluxui.dev/components/file-upload) with its dropzone
and file-item composition for an authorized upload flow. Give a browse path
besides drag/drop, clear limits, progress, and actionable failures. Server
validation, storage permissions, and removal behavior must remain real.

## 8. Modal, flyout, split view, or full page?

| Pattern             | Choose when                                         | Avoid when                                           |
| ------------------- | --------------------------------------------------- | ---------------------------------------------------- |
| Inline Flux editor  | Small independent edit                              | Several dependent fields require atomic save         |
| Dropdown/menu       | Targeted actions or compact options                 | Long forms or persistent structure                   |
| Popover composition | Anchored secondary content/editor                   | Sustained complex work                               |
| Modal               | Focused decision or short bounded form              | Routine edits repeatedly interrupt work              |
| Modal flyout        | Temporary details/edit while retaining list context | Task needs a full working canvas                     |
| Split view          | Repeated inspect-and-act queue work                 | Narrow viewport without collapse/navigation strategy |
| Full page           | Complex forms, deep editing, multi-section work     | Simple reversible property edit                      |

Use [modal](https://fluxui.dev/components/modal) and documented triggers/close
components. Flyouts use the current `flyout` API. Responsive application
navigation uses the sidebar layout, not a blanket flyout substitution.

```blade
<flux:modal.trigger name="edit-profile">
    <flux:button>Edit profile</flux:button>
</flux:modal.trigger>
<flux:modal name="edit-profile" flyout>
    <form wire:submit="saveProfile" class="space-y-4">
        <flux:heading level="2">Edit profile</flux:heading>
        <flux:input wire:model="name" label="Name" />
        <div class="flex justify-end gap-2">
            <flux:modal.close>
                <flux:button variant="ghost">Cancel</flux:button>
            </flux:modal.close>
            <flux:button type="submit" variant="primary">Save changes</flux:button>
        </div>
    </form>
</flux:modal>
```

Cancel and unsaved-state rules follow [engineering.md](engineering.md#forms). On success,
close only after the server accepts the change. Restore focus and preserve list
position. Destructive confirmation identifies the target, count, and consequences.

## 9. Status, progress, and feedback

Use [badge](https://fluxui.dev/components/badge) for useful compact status/counts,
not every property. Plain text is often clearer. Pair color with explicit state.

Use [progress](https://fluxui.dev/components/progress) for known completion
rather than a homemade segmented bar. For workflow stages, compose headings,
text, badges, and separators; distinguish completed/current/blocked stages.
Do not pretend stages are navigation tabs unless switching stages is the task.

Use [callout](https://fluxui.dev/components/callout) for persistent contextual
warnings, `flux:error` for validation, and
[toast](https://fluxui.dev/components/toast) for brief server-confirmed feedback.
Undo/retry must be an actual authorized action. Keep consequential errors
available beyond a transient toast.

Loading states follow [engineering.md](engineering.md#loading-and-motion).
[Tooltips](https://fluxui.dev/components/tooltip) supplement accessible labels;
they must not be the only way to discover a required action.

## 10. Command palettes and workflow boards

When the [palette criteria](information-architecture.md#command-palette-behavior) are met
and a palette is authorized, compose [command](https://fluxui.dev/components/command)
inside a modal, using its input and item components. Behavior follows the same reference.
Do not create a new command engine just to use this component.

Use [kanban](https://fluxui.dev/components/kanban) for workflow-state movement
when the task benefits from lanes; keep tables for cross-record comparison.
Compose its columns, headers, cards, and menus. Drag/drop must map to the same
authorized server mutation as a keyboard/pointer alternative. Do not add a board
view simply because Flux provides one.
