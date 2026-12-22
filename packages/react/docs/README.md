# `@servicenow/ui-react` docs

One page per component, hook, and utility, plus guides that apply to all of them. Each
component page has a worked example that is typechecked against the source. It also has
a props table generated from the source's JSDoc, and notes on when to use something else.

## Guides

- [Import paths](./ImportPaths.md): which entry each export comes from, and which exports must share one.
- [Styling](./Styling.md): styled and unstyled entries, design tokens, dark mode and density, and overriding styles.
- [Localization](./Localization.md): what comes in the user's language, what you can rename, and what's English-only.
- [Accessibility](./Accessibility.md): what the components handle for keyboard and screen-reader users, and what your app owns.
- [Third-party libraries](./ThirdPartyLibraries.md): map popups, third-party CSS, anchoring to a marker, and third-party popovers in a Dialog.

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
- [Icons](./icons.md): the components' own icon set, re-exported.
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
