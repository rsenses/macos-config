# FluxUI: native component contract

Use Laravel, Blade, Livewire, and official Flux components, including Pro.
Determine the UX pattern first; component availability is not a reason to add
a feature or choose the wrong interaction.

## Verify before using

Inspect installed versions, existing usage, published overrides, and available
components. Check [official documentation](https://fluxui.dev/components) for
each name, prop, variant, slot, structure, and behavior used. Prefer the specific
component reference over an older generic example. Do not infer API names from
another library or assume current docs match an older installed version.

If an equivalent is unclear, APIs conflict, several materially different
patterns remain plausible, or the component is unavailable, stop and ask.
Do not silently install dependencies, publish components, or invent replacements.

## Preference order

1. Adequate official Flux component.
2. Composition of official Flux components.
3. Flux plus contextual Tailwind layout.
4. Custom HTML/Tailwind only when necessary; ask before creating a reusable
   control or substituting a missing component.

Native HTML for semantic regions and native scrolling is normal layout, not a
parallel control library. Use CSS/Tailwind overflow for independent scrolling;
ask if additional interaction cannot reasonably be achieved this way.

## Concise by default, composable when needed

```blade
<flux:input wire:model="email" label="Email" type="email" />
```

Use the expanded form only when its additional control is useful:

```blade
<flux:field>
    <flux:label>Email</flux:label>
    <flux:input wire:model="email" type="email" />
    <flux:error name="email" />
</flux:field>
```

Validation and authorization remain on the server. Do not create a wrapper
family merely to rename Flux components.

## Intent before styling

| Action intent | Flux button variant   | Guidance                                                  |
| ------------- | --------------------- | --------------------------------------------------------- |
| Primary       | `primary`             | Main commit/start action, used sparingly                  |
| Secondary     | `outline` or `filled` | Supporting action with appropriate emphasis               |
| Quiet         | `ghost` or `subtle`   | Toolbar, overflow, contextual actions                     |
| Destructive   | `danger`              | Clearly labelled; confirm or use an established undo flow |

Use supported sizes such as `sm` when the context benefits; never force internal
heights, padding, radii, or focus styles to hit arbitrary density targets.
Icon-only buttons need an accessible name; Flux handles their square shape.

## Layout belongs to the application

```blade
<form wire:submit="save" class="space-y-4">
    <flux:input wire:model="name" label="Name" />
    <flux:textarea wire:model="notes" label="Notes" />
    <div class="flex justify-end gap-2">
        <flux:button type="submit" variant="primary">Save changes</flux:button>
    </div>
</form>
```

These are composition snippets, not complete backend implementations.
Reuse the application's actual properties and actions.

Keep component appearance native. Retain an existing font, accent, and light/dark
behavior. If theme work is authorized, use [Flux theming](https://fluxui.dev/docs/theming)
centrally, not per-call internal overrides.

## Icons and feedback

Use component `icon` props or `flux:icon.*`. Heroicons are native; use
`php artisan flux:icon` to import Lucide when needed, following
[the official icon reference](https://fluxui.dev/components/icon).
Do not add icons that duplicate an already clear label.

Use existing loading, errors, and feedback paths. Flux buttons bound to actions
provide loading feedback; check the installed API before adding duplicate state
machinery. Use field errors for validation, callouts for persistent context, and
toasts for brief feedback—not as the only record of a consequential failure.

## References

- [Principles](https://fluxui.dev/docs/principles)
- [Patterns](https://fluxui.dev/docs/patterns)
- [Button](https://fluxui.dev/components/button)
- [Field](https://fluxui.dev/components/field)
- [Installation](https://fluxui.dev/docs/installation)
- Product patterns: sibling skill → `components.md`
