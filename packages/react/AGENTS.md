# Agent guide: `@servicenow/ui-react`

For coding agents that build an app with this package. The docs for the installed
version are in [`docs/`](./docs/README.md), next to this file.

## Read these first

1. [`docs/QuickStart.md`](./docs/QuickStart.md): the imports, the components that
   most pages need, a list with a record panel, and the checks to do before you finish.
2. [`docs/README.md`](./docs/README.md): the index of every component, hook, and
   guide.
3. The page of each component that you use. Follow its "Basic usage" example. Its
   props table lists every prop that the component has.

## Rules

- To show, edit, or list records, use `NowForm` or `NowList` with a `table`. The two
  components replace forms and tables that you build from base components.
- Import each component from its own entry, such as `@servicenow/ui-react/Button`.
  Exports that share React context must come from the same entry. See
  [`docs/ImportPaths.md`](./docs/ImportPaths.md).
- Use the `--ds-*` design tokens for colors and spacing, in place of literal color
  and pixel values. See [`docs/Styling.md`](./docs/Styling.md).
- Give each list a `caption`, each dialog a title, each group of controls a name, and
  each icon-only button an `aria-label`. See
  [`docs/Accessibility.md`](./docs/Accessibility.md).

## Before you finish

Do the checks in
[Before you finish](./docs/QuickStart.md#before-you-finish) on each page that you
built.
