# `@servicenow/ui-react` docs

One page per component, hook, and utility. Each page has a worked example that is
typechecked against the source. It also has a props table generated from the source's
JSDoc, and notes on when to use something else.

## Schema-driven components

Point these at a ServiceNow table and they fetch the schema and record, render the
form or list, and save changes back.

- [NowForm](./NowForm.md): a record form, built from a table or from a JSON Schema.
- [NowField](./NowField.md): per-field overrides, custom rendering, and field-level validation.
- [NowList](./NowList.md): a record list over a table, or over rows you supply.
- [NowFormActions](./NowFormActions.md): a form's action bar, rendered anywhere on the page.
- [FormMessages](./FormMessages.md): a host for a form's messages outside the form itself.
- [FieldWrapper](./FieldWrapper.md): the label-and-layout wrapper every widget renders inside.
- [NowInstanceProvider](./NowInstanceProvider.md): which ServiceNow instance a subtree of components talks to.

## Form controls

- [Checkbox](./Checkbox.md): an independent on/off choice, with an indeterminate state.
- [Input](./Input.md): a single-line field, plus the `Field` label/hint/error wrapper.
- [RadioGroup](./RadioGroup.md): a few mutually exclusive options, all visible.
- [ReadOnlyValue](./ReadOnlyValue.md): a resolved value shown in an input's shape.
- [Select](./Select.md): a dropdown over a known list.
- [Slider](./Slider.md): a number, or a range, on a bounded scale.
- [Switch](./Switch.md): a setting that applies immediately.
- [Textarea](./Textarea.md): multi-line prose.
- [Toggle](./Toggle.md): a two-state button, standalone or segmented (`ToggleGroup`).
- [Typeahead](./Typeahead.md): type-to-search over an async list.

## Overlays

- [AlertDialog](./AlertDialog.md): confirm a destructive action.
- [ContextMenu](./ContextMenu.md): right-click shortcuts.
- [Dialog](./Dialog.md): a modal panel for a focused task.
- [DropdownMenu](./DropdownMenu.md): a menu of actions on a button.
- [HoverCard](./HoverCard.md): a preview card on hover.
- [Popover](./Popover.md): a non-modal panel for small interactive content.
- [Tooltip](./Tooltip.md): a short label on hover or focus.

## Layout and navigation

- [Accordion](./Accordion.md): stacked collapsible sections.
- [Card](./Card.md): a bordered container with header, body, and footer slots.
- [Heading](./Heading.md): a page or section title, rendered as the correct `<h1>` to `<h6>` tag.
- [NavigationMenu](./NavigationMenu.md): a top-level nav bar with panels.
- [ScrollArea](./ScrollArea.md): a bounded region with styled scrollbars.
- [Separator](./Separator.md): a rule between groups.
- [Tabs](./Tabs.md): alternative views of one subject.

## Display

- [Avatar](./Avatar.md): a person's picture, with an initials fallback.
- [Badge](./Badge.md): a small inline status or category label.
- [Button](./Button.md): a clickable action.
- [NotificationMessage](./NotificationMessage.md): a toast or banner message not tied to one field.
- [Progress](./Progress.md): how far along a task is.

## Hooks

The data layer behind the schema-driven components. Use them to build your own UI on
the same requests.

- [useGlideForm](./useGlideForm.md): load a record's schema, layout, and data.
- [useGlideList](./useGlideList.md): load a page of records.
- [useGlideSubmit](./useGlideSubmit.md): insert or update a record.
- [useGlideDelete](./useGlideDelete.md): delete a record.
- [useGlideActions](./useGlideActions.md): the record's UI Actions (the platform's form buttons).
- [useReferenceLookup](./useReferenceLookup.md): debounced reference-field search.
- [useDataLookup](./useDataLookup.md): recompute derived fields as the user edits.
- [useDependentChoices](./useDependentChoices.md): keep a dependent choice list in sync.
- [useInstanceOptions](./useInstanceOptions.md): read the instance options the nearest provider supplies.

## Utilities

- [Widgets](./widgets.md): decide which component renders a schema field.
- [cx](./cx.md): join class names.
- [icons](./icons.md): the components' own icon set, re-exported.

## Import paths

Every page shows the import it needs. The paths follow one scheme:

| What | Path | Example |
| --- | --- | --- |
| A styled component | `@servicenow/nui-react/<Component>` | `@servicenow/nui-react/Button` |
| The same component, unstyled | `@servicenow/nui-react/unstyled/<Component>` | `@servicenow/nui-react/unstyled/Button` |
| A data hook | `@servicenow/nui-react/hooks/<hook>` | `@servicenow/nui-react/hooks/useGlideForm` |
| A utility | `@servicenow/nui-react/<utility>` | `@servicenow/nui-react/cx`, `@servicenow/nui-react/icons` |
| Anything, from the barrel | `@servicenow/nui-react` | `NowInstanceProvider`, `useInstanceOptions`, the `ReactWidget` type |
| The design tokens only | `@servicenow/nui-react/tokens.css` | |

`@servicenow/nui-react/unstyled` is the unstyled barrel. `NowInstanceProvider` and
`useInstanceOptions` have no subpath of their own; import them from a barrel.

The build bundles each entry on its own. Entries don't share React contexts.
Three groups of exports talk through context:

- `NowInstanceProvider`, and the `NowForm`, `NowList`, and hooks under it.
- `NowForm`, and the `FieldWrapper`, `Input`, `ReadOnlyValue`, `Select`, `Textarea`,
  and `Typeahead` inside a custom widget.
- `NowForm` or `NowFormProvider`, and the `NowFormActions`, `FormMessages`,
  `useFormActions`, and `useFormDirty` that read its state.

If you mix entries within a group, the consumer doesn't see the provider. A
`NowForm` from `@servicenow/nui-react/NowForm` ignores a `NowInstanceProvider`
from `@servicenow/nui-react`. Import every member of a group from the root barrel,
`@servicenow/nui-react`.

`@servicenow/nui-react` is the complete barrel. `@servicenow/nui-react/unstyled`
lacks `useGlideActions`, `useGlideDelete`, `UnknownFieldError`, `displayStringOf`,
`isDisplayMode`, `isEditable`, and `resolveInstanceUrl`. It also lacks the
`InstanceConfig`, `InstanceOptions`, `InstanceRequest`, `SnHttpClient`, and
`NowListColumnsChangeEvent` types, and the option and result types of
`useGlideActions` and `useGlideDelete`.

The styled barrel imports every component's CSS, whichever
components you use. A component's subpath imports only its own CSS.

## Styled and unstyled

Every component is importable two ways:

```ts
import { Button } from "@servicenow/ui-react/Button"; // with CSS
import { Button } from "@servicenow/ui-react/unstyled/Button"; // without
```

The styled entry imports the component's CSS as a side effect. The unstyled entry is
the same component with no CSS at all, for apps that bring their own. Class names and
DOM are identical in both. The pages here use the styled paths.

## Design tokens

Every styled component loads `tokens.css`. It defines the `--ds-*` custom properties
once for the page. The groups are color (`--ds-color-*`, `--ds-bg-*`, `--ds-text-*`, `--ds-border-*`),
spacing (`--ds-space-*`), radius, font, shadow, z-index, motion (`--ds-duration-*`,
`--ds-easing-*`), and the focus ring.

The values are the Horizon 2.0 defaults. They are fixed: `tokens.css` doesn't read the
host's theme variables (`--now-*`). To change a value, set the `--ds-*` property
yourself.

You can use the tokens in your own CSS too. A page that uses no styled component can
import them directly:

```ts
import "@servicenow/ui-react/tokens.css";
```

## Theme, density, and motion

Light is the default. Two HTML attributes switch the subtree they are set on:

| Attribute | Effect |
| --- | --- |
| `data-theme="dark"` | Dark color values, and `color-scheme: dark`. |
| `data-density="comfy"` | Spacing unit 6px instead of 4px (`--ds-space-1` is `0.375rem`). |
| `data-density="cozy"` | Spacing unit 2px (`--ds-space-1` is `0.125rem`). |

Density scales spacing only. Control heights stay fixed. Under
`prefers-reduced-motion: reduce`, every `--ds-duration-*` token drops to `1ms`.

```html
<html data-theme="dark" data-density="cozy">
```

## Overriding styles

All library CSS is in the `ui` cascade layer. CSS outside any layer beats layered CSS
whatever its specificity. So a single class in your own stylesheet overrides a
component, with no chained `.ds-*` selectors and no `!important`:

```css
.toolbar-action:hover { background: var(--ds-color-accent-1); }
```

The same works for a variant the library doesn't have. A success message, for
example, is a `neutral` message (announced as a status) restyled with a class:

```tsx
<NotificationMessage level="neutral" className="msg-positive">Saved</NotificationMessage>
```

```css
.msg-positive {
	background: var(--ds-color-positive-1);
}

.msg-positive .ds-notification__text,
.msg-positive .ds-notification__icon {
	color: var(--ds-color-positive-9);
}
```

The layer has two consequences:

- Your global resets win too. An unlayered `* { margin: 0; padding: 0 }` or
  `button { all: unset }` strips the components' spacing and borders. Scope resets
  to your own markup, or put them in a layer.
- If your app uses layers itself (Tailwind does), the layer declared last wins.
  Declare `base` (resets) before `ui`, so resets don't strip the library's styles.
  Declare `components` and `utilities` after `ui`, so your overrides still win.
  Declare the order once, at the top of your first stylesheet:
  `@layer base, ui, components, utilities;`.

## Regenerating

The props and types tables come from the source's TypeScript and JSDoc. A script
injects them into these pages between `MARKDOWN-AUTO-DOCS` markers. Examples come
from `examples/` the same way.

```bash
pnpm run docs:generate  # typedoc → tables → inject into docs/
pnpm run docs:check     # fail if the checked-in pages are stale
```

`docs/typedoc/` and `docs/generated/` are build intermediates. They are gitignored,
because their content ends up inside these pages. The `.md` files here are the
artifact: they are committed, and they ship in the package.

Edit the prose here and the code in `examples/`. Never edit inside a marker block,
because the next generate overwrites it. To change a props table, change the JSDoc
in `src/`.
