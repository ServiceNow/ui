# Accessibility (/ui/pr-preview/pr-328/docs/react/accessibility)

<Callout type="info">
The components haven't been audited against WCAG, and the repo has no automated accessibility checks yet. This page describes how they're built, not a compliance claim.
</Callout>

## What the components handle [#what-the-components-handle]

- **Keyboard and focus.** Overlays, menus, and most controls are built on Radix
  UI primitives: Accordion, AlertDialog, Checkbox, ContextMenu, Dialog,
  DropdownMenu, HoverCard, NavigationMenu, Popover, RadioGroup, Select,
  Slider, Switch, Tabs, Toggle, and Tooltip. They come with keyboard support,
  focus management (a dialog traps focus and returns it on close), and the
  matching ARIA roles and states.
- **Form fields.** [FieldWrapper](/ui/pr-preview/pr-328/docs/react/components/now-form/field-wrapper)
  points each label at its field. Input, Textarea, Select, and Typeahead set their
  own `id`, `aria-describedby`, and `aria-invalid`. A read-only field drops the
  required marker, since it can't be filled in.
- **Lists.** [NowList](/ui/pr-preview/pr-328/docs/react/components/now-list) renders a real `<table>`.
  Clickable rows work from the keyboard, sort state is announced, and loading is
  announced to screen readers.
- **Motion.** Animations turn off when the user's system asks for reduced
  motion.

## What your app still owns [#what-your-app-still-owns]

- **Names.** Give every NowList a `caption`, every Dialog a title, and every
  icon-only button an `aria-label`.
- **Your own controls inside a form.** A bare native element inside a NowForm
  field needs `id={useFieldA11y()?.id}`, or it stays unlabelled. A composite
  control needs `aria-labelledby={useFieldA11y()?.labelId}` on its group. See
  [FieldWrapper](/ui/pr-preview/pr-328/docs/react/components/now-form/field-wrapper#accessibility).
- **Required information.** Hint tooltips and hover cards don't reach touch
  users. Anything a user must read belongs in the label, the page, or a
  validation message.
- **Contrast.** If you override `--ds-*` color tokens, check the new colors'
  contrast yourself. See [Styling](/ui/pr-preview/pr-328/docs/react/styling#design-tokens).
- **Language.** Some screen-reader labels are English-only. See
  Localization.

## Per-component notes [#per-component-notes]

These pages each have an Accessibility section with details for that component:

- Platform: [NowForm](/ui/pr-preview/pr-328/docs/react/components/now-form#accessibility),
  [FieldWrapper](/ui/pr-preview/pr-328/docs/react/components/now-form/field-wrapper#accessibility),
  [FormMessages](/ui/pr-preview/pr-328/docs/react/components/now-form/form-messages#accessibility),
  [NowFormActions](/ui/pr-preview/pr-328/docs/react/components/now-form/now-form-actions#accessibility),
  [NowList](/ui/pr-preview/pr-328/docs/react/components/now-list#accessibility).
- Base:
  [Accordion](/ui/pr-preview/pr-328/docs/react/components/accordion#accessibility),
  [AlertDialog](/ui/pr-preview/pr-328/docs/react/components/alert-dialog#accessibility),
  [Avatar](/ui/pr-preview/pr-328/docs/react/components/avatar#accessibility),
  [Badge](/ui/pr-preview/pr-328/docs/react/components/badge#accessibility),
  [Button](/ui/pr-preview/pr-328/docs/react/components/button#accessibility),
  [Card](/ui/pr-preview/pr-328/docs/react/components/card#accessibility),
  [Checkbox](/ui/pr-preview/pr-328/docs/react/components/checkbox#accessibility),
  [ContextMenu](/ui/pr-preview/pr-328/docs/react/components/context-menu#accessibility),
  [Dialog](/ui/pr-preview/pr-328/docs/react/components/dialog#accessibility),
  [DropdownMenu](/ui/pr-preview/pr-328/docs/react/components/dropdown-menu#accessibility),
  [Heading](/ui/pr-preview/pr-328/docs/react/components/heading#accessibility),
  [HoverCard](/ui/pr-preview/pr-328/docs/react/components/hover-card#accessibility),
  [Icons](/ui/pr-preview/pr-328/docs/react/components/icons#accessibility),
  [Input](/ui/pr-preview/pr-328/docs/react/components/input#accessibility),
  [NavigationMenu](/ui/pr-preview/pr-328/docs/react/components/navigation-menu#accessibility),
  [NotificationMessage](/ui/pr-preview/pr-328/docs/react/components/notification-message#accessibility),
  [Popover](/ui/pr-preview/pr-328/docs/react/components/popover#accessibility),
  [Progress](/ui/pr-preview/pr-328/docs/react/components/progress#accessibility),
  [RadioGroup](/ui/pr-preview/pr-328/docs/react/components/radio-group#accessibility),
  [ReadOnlyValue](/ui/pr-preview/pr-328/docs/react/components/read-only-value#accessibility),
  [ScrollArea](/ui/pr-preview/pr-328/docs/react/components/scroll-area#accessibility),
  [Select](/ui/pr-preview/pr-328/docs/react/components/select#accessibility),
  [Separator](/ui/pr-preview/pr-328/docs/react/components/separator#accessibility),
  [Slider](/ui/pr-preview/pr-328/docs/react/components/slider#accessibility),
  [Switch](/ui/pr-preview/pr-328/docs/react/components/switch#accessibility),
  [Tabs](/ui/pr-preview/pr-328/docs/react/components/tabs#accessibility),
  [Textarea](/ui/pr-preview/pr-328/docs/react/components/textarea#accessibility),
  [Toggle](/ui/pr-preview/pr-328/docs/react/components/toggle#accessibility),
  [Tooltip](/ui/pr-preview/pr-328/docs/react/components/tooltip#accessibility),
  [Typeahead](/ui/pr-preview/pr-328/docs/react/components/typeahead#accessibility).