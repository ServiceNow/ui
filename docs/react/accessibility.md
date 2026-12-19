# Accessibility (/ui/docs/react/accessibility)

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
- **Form fields.** [FieldWrapper](/ui/docs/react/components/now-form/field-wrapper)
  points each label at its field. Input, Textarea, Select, and Typeahead set their
  own `id`, `aria-describedby`, and `aria-invalid`. A read-only field drops the
  required marker, since it can't be filled in.
- **Lists.** [NowList](/ui/docs/react/components/now-list) renders a real `<table>`.
  Clickable rows work from the keyboard, sort state is announced, and loading is
  announced to screen readers.
- **Motion.** Animations turn off when the user's system asks for reduced
  motion.

## What your app still owns [#what-your-app-still-owns]

- **Names.** Give every NowList a `caption`, every Dialog a title, and every
  icon-only button an `aria-label`.
- **Your own controls inside a form.** A bare native element inside a NowForm
  field needs `id={useFieldA11y()?.id}`, or it stays unlabelled. See
  [FieldWrapper](/ui/docs/react/components/now-form/field-wrapper#accessibility).
- **Required information.** Hint tooltips and hover cards don't reach touch
  users. Anything a user must read belongs in the label, the page, or a
  validation message.
- **Contrast.** If you override `--ds-*` color tokens, check the new colors'
  contrast yourself. See [Styling](/ui/docs/react/styling#design-tokens).
- **Language.** Some screen-reader labels are English-only. See
  Localization.

## Per-component notes [#per-component-notes]

These pages each have an Accessibility section with details for that component:

- Platform: [NowForm](/ui/docs/react/components/now-form#accessibility),
  [FieldWrapper](/ui/docs/react/components/now-form/field-wrapper#accessibility),
  [FormMessages](/ui/docs/react/components/now-form/form-messages#accessibility),
  [NowFormActions](/ui/docs/react/components/now-form/now-form-actions#accessibility),
  [NowList](/ui/docs/react/components/now-list#accessibility).
- Base:
  [Accordion](/ui/docs/react/components/accordion#accessibility),
  [AlertDialog](/ui/docs/react/components/alert-dialog#accessibility),
  [Avatar](/ui/docs/react/components/avatar#accessibility),
  [Badge](/ui/docs/react/components/badge#accessibility),
  [Button](/ui/docs/react/components/button#accessibility),
  [Card](/ui/docs/react/components/card#accessibility),
  [Checkbox](/ui/docs/react/components/checkbox#accessibility),
  [ContextMenu](/ui/docs/react/components/context-menu#accessibility),
  [Dialog](/ui/docs/react/components/dialog#accessibility),
  [DropdownMenu](/ui/docs/react/components/dropdown-menu#accessibility),
  [Heading](/ui/docs/react/components/heading#accessibility),
  [HoverCard](/ui/docs/react/components/hover-card#accessibility),
  [Icons](/ui/docs/react/components/icons#accessibility),
  [Input](/ui/docs/react/components/input#accessibility),
  [NavigationMenu](/ui/docs/react/components/navigation-menu#accessibility),
  [NotificationMessage](/ui/docs/react/components/notification-message#accessibility),
  [Popover](/ui/docs/react/components/popover#accessibility),
  [Progress](/ui/docs/react/components/progress#accessibility),
  [RadioGroup](/ui/docs/react/components/radio-group#accessibility),
  [ReadOnlyValue](/ui/docs/react/components/read-only-value#accessibility),
  [ScrollArea](/ui/docs/react/components/scroll-area#accessibility),
  [Select](/ui/docs/react/components/select#accessibility),
  [Separator](/ui/docs/react/components/separator#accessibility),
  [Slider](/ui/docs/react/components/slider#accessibility),
  [Switch](/ui/docs/react/components/switch#accessibility),
  [Tabs](/ui/docs/react/components/tabs#accessibility),
  [Textarea](/ui/docs/react/components/textarea#accessibility),
  [Toggle](/ui/docs/react/components/toggle#accessibility),
  [Tooltip](/ui/docs/react/components/tooltip#accessibility),
  [Typeahead](/ui/docs/react/components/typeahead#accessibility).