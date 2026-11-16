# `@servicenow/nui-react` docs

One page per component, hook, and utility. Each has a worked example that is
typechecked against the source, a props table generated from it, and notes on when
to reach for something else.

## Schema-driven components

The reason the package exists — point them at a ServiceNow table and they fetch,
render, and save.

- [NowForm](./NowForm.md) — a record form, from a table or from a JSON Schema.
- [NowField](./NowField.md) — per-field overrides, custom rendering, and field-level validation.
- [NowList](./NowList.md) — a record list with server-side sorting, filtering, grouping, and paging.
- [NowFormActions](./NowFormActions.md) — a form's action bar, rendered anywhere on the page.
- [FormMessages](./FormMessages.md) — where a form's messages go, hosted somewhere other than the form itself.
- [FieldWrapper](./FieldWrapper.md) — the label-and-layout wrapper every widget renders inside.
- [NowInstanceProvider](./NowInstanceProvider.md) — which ServiceNow instance a subtree of components talks to.

## Form controls

- [Checkbox](./Checkbox.md) — an independent on/off choice, with an indeterminate state.
- [Input](./Input.md) — a single-line field, plus the `Field` label/hint/error wrapper.
- [RadioGroup](./RadioGroup.md) — a few mutually exclusive options, all visible.
- [ReadOnlyValue](./ReadOnlyValue.md) — a resolved value shown in an input's shape.
- [Select](./Select.md) — a dropdown over a known list.
- [Slider](./Slider.md) — a number, or a range, on a bounded scale.
- [Switch](./Switch.md) — a setting that applies immediately.
- [Textarea](./Textarea.md) — multi-line prose.
- [Toggle](./Toggle.md) — a two-state button, standalone or segmented (`ToggleGroup`).
- [Typeahead](./Typeahead.md) — type-to-search over an async list.

## Overlays

- [AlertDialog](./AlertDialog.md) — confirm something destructive.
- [ContextMenu](./ContextMenu.md) — right-click shortcuts.
- [Dialog](./Dialog.md) — a modal panel for a focused task.
- [DropdownMenu](./DropdownMenu.md) — a menu of actions on a button.
- [HoverCard](./HoverCard.md) — a preview card on hover.
- [Popover](./Popover.md) — a non-modal panel for small interactive content.
- [Tooltip](./Tooltip.md) — a short label on hover or focus.

## Layout and navigation

- [Accordion](./Accordion.md) — stacked collapsible sections.
- [Card](./Card.md) — a bordered container with header/body/footer slots.
- [Heading](./Heading.md) — a page or section title, rendered as the correct `<h1>`-`<h6>` tag.
- [NavigationMenu](./NavigationMenu.md) — a top-level nav bar with panels.
- [ScrollArea](./ScrollArea.md) — a bounded region with styled scrollbars.
- [Separator](./Separator.md) — a rule between groups.
- [Tabs](./Tabs.md) — alternative views of one subject.

## Display

- [Avatar](./Avatar.md) — a person's picture, with an initials fallback.
- [Badge](./Badge.md) — a small inline status or category label.
- [Button](./Button.md) — a clickable action.
- [NotificationMessage](./NotificationMessage.md) — a toast or banner message not tied to one field.
- [Progress](./Progress.md) — how far along something is.

## Hooks

The data layer behind the schema-driven components, exported so you can drive
things yourself.

- [useGlideForm](./useGlideForm.md) — load a record's schema, layout, and data.
- [useGlideList](./useGlideList.md) — load a page of records.
- [useGlideSubmit](./useGlideSubmit.md) — insert or update a record.
- [useGlideDelete](./useGlideDelete.md) — delete a record.
- [useGlideActions](./useGlideActions.md) — the record's platform UI Actions.
- [useReferenceLookup](./useReferenceLookup.md) — debounced reference-field search.
- [useDataLookup](./useDataLookup.md) — recompute derived fields as the user edits.
- [useDependentChoices](./useDependentChoices.md) — keep a dependent choice list in sync.
- [useInstanceOptions](./useInstanceOptions.md) — read the instance options the nearest provider supplies.

## Utilities

- [Widget registry](./registry.md) — decide which component renders a schema field.
- [cx](./cx.md) — join class names.
- [icons](./icons.md) — the components' own icon set, re-exported.

## Styled and unstyled

Every component is importable two ways:

```ts
import { Button } from "@servicenow/nui-react/Button"; // with CSS
import { Button } from "@servicenow/nui-react/unstyled/Button"; // without
```

The styled entry adds a CSS side-effect import; the unstyled one is the same
component with no styles at all, for apps that bring their own. The pages here use
the styled paths.

## Design tokens

Every styled component loads `tokens.css`, which defines the `--ds-*` custom
properties (colors, spacing, radius, type) once for the page. The values are
the Horizon 2.0 light theme and don't read the host's theme variables; set a
`--ds-*` property yourself to change one. Use them in your own CSS too. A page
that uses no styled component can import them directly:

```ts
import "@servicenow/nui-react/tokens.css";
```

## Overriding styles

All library CSS is in the `nui` cascade layer, and CSS outside any layer beats
layered CSS whatever its specificity. So a single class in your own stylesheet
overrides a component — no chained `.ds-*` selectors or `!important`:

```css
.toolbar-action:hover { background: var(--ds-color-accent-1); }
```

The same works for a variant the library doesn't have. A success message, for
example, is a `neutral` one (which is announced as a status) restyled with a
class:

```tsx
<NotificationMessage level="neutral" className="msg-positive">Saved</NotificationMessage>
```

```css
.msg-positive {
	background: var(--ds-color-positive-1);
	color: var(--ds-color-positive-9);
}
```

Two consequences of the layer:

- Your global resets win too. An unlayered `* { margin: 0; padding: 0 }` or
  `button { all: unset }` strips the components' spacing and borders. Scope
  resets to your own markup, or put them in a layer.
- If your app uses layers itself (e.g. Tailwind), the layer declared last wins.
  Declare `base` (resets) before `nui` so resets don't strip the library's
  styles, and leave `components` and `utilities` after it so your overrides
  still win. Declare the order once, at the top of your first stylesheet:
  `@layer base, nui, components, utilities;`.

## Regenerating

Props and types tables are generated from the source's TypeScript and JSDoc, then
injected into these pages between `MARKDOWN-AUTO-DOCS` markers. Examples are pulled
from `examples/` the same way.

```bash
pnpm run docs:generate  # typedoc → tables → inject into docs/
pnpm run docs:check     # fail if the checked-in pages are stale
```

`docs/typedoc/` and `docs/generated/` are build intermediates — gitignored, since
their content ends up inside these pages anyway. The `.md` files here are the
artifact: what's committed, and what ships in the package.

Edit the prose here and the code in `examples/`; never edit inside a marker block —
it's overwritten. To change a props table, change the JSDoc in `src/`.
