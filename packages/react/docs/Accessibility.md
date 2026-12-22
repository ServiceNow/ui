# Accessibility

What the components handle for keyboard and screen-reader users, and what your app still owns.

> [!NOTE]
> The components haven't been audited against WCAG, and the repo has no automated accessibility checks yet. This page describes how they're built, not a compliance claim.

## What the components handle

- **Keyboard and focus.** Overlays, menus, and most controls are built on Radix
  UI primitives: Accordion, AlertDialog, Checkbox, ContextMenu, Dialog,
  DropdownMenu, HoverCard, NavigationMenu, Popover, RadioGroup, Select,
  Slider, Switch, Tabs, Toggle, and Tooltip. They come with keyboard support,
  focus management (a dialog traps focus and returns it on close), and the
  matching ARIA roles and states.
- **Form fields.** [FieldWrapper](./FieldWrapper.md)
  points each label at its field. Input, Textarea, Select, and Typeahead set their
  own `id`, `aria-describedby`, and `aria-invalid`. A read-only field drops the
  required marker, since it can't be filled in.
- **Lists.** [NowList](./NowList.md) renders a real `<table>`.
  Clickable rows work from the keyboard, sort state is announced, and loading is
  announced to screen readers.
- **Motion.** Animations turn off when the user's system asks for reduced
  motion.

## What your app still owns

- **Names.** Give every NowList a `caption`, every Dialog a title, and every
  icon-only button an `aria-label`.
- **Your own controls inside a form.** A bare native element inside a NowForm
  field needs `id={useFieldA11y()?.id}`, or it stays unlabelled. A composite
  control needs `aria-labelledby={useFieldA11y()?.labelId}` on its group. See
  [FieldWrapper](./FieldWrapper.md#accessibility).
- **Required information.** Hint tooltips and hover cards don't reach touch
  users. Anything a user must read belongs in the label, the page, or a
  validation message.
- **Contrast.** If you override `--ds-*` color tokens, check the new colors'
  contrast yourself. See [Styling](./Styling.md#design-tokens).
- **Language.** Some screen-reader labels are English-only. See
  [Localization](./Localization.md#whats-english-only).

## Per-component notes

These pages each have an Accessibility section with details for that component:

- Platform: [NowForm](./NowForm.md#accessibility),
  [FieldWrapper](./FieldWrapper.md#accessibility),
  [FormMessages](./FormMessages.md#accessibility),
  [NowFormActions](./NowFormActions.md#accessibility),
  [NowList](./NowList.md#accessibility).
- Base:
  [Accordion](./Accordion.md#accessibility),
  [AlertDialog](./AlertDialog.md#accessibility),
  [Avatar](./Avatar.md#accessibility),
  [Badge](./Badge.md#accessibility),
  [Button](./Button.md#accessibility),
  [Card](./Card.md#accessibility),
  [Checkbox](./Checkbox.md#accessibility),
  [ContextMenu](./ContextMenu.md#accessibility),
  [Dialog](./Dialog.md#accessibility),
  [DropdownMenu](./DropdownMenu.md#accessibility),
  [Heading](./Heading.md#accessibility),
  [HoverCard](./HoverCard.md#accessibility),
  [Icons](./icons.md#accessibility),
  [Input](./Input.md#accessibility),
  [NavigationMenu](./NavigationMenu.md#accessibility),
  [NotificationMessage](./NotificationMessage.md#accessibility),
  [Popover](./Popover.md#accessibility),
  [Progress](./Progress.md#accessibility),
  [RadioGroup](./RadioGroup.md#accessibility),
  [ReadOnlyValue](./ReadOnlyValue.md#accessibility),
  [ScrollArea](./ScrollArea.md#accessibility),
  [Select](./Select.md#accessibility),
  [Separator](./Separator.md#accessibility),
  [Slider](./Slider.md#accessibility),
  [Switch](./Switch.md#accessibility),
  [Tabs](./Tabs.md#accessibility),
  [Textarea](./Textarea.md#accessibility),
  [Toggle](./Toggle.md#accessibility),
  [Tooltip](./Tooltip.md#accessibility),
  [Typeahead](./Typeahead.md#accessibility).
