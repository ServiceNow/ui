# `@servicenow/nui-react`

React components for schema-driven ServiceNow table forms — plus the design-system
primitives they're built from.

## Install

```bash
npm install @servicenow/nui-react
```

Requires React 19.

## Use

The shortest path: the form fetches the schema and the record, and saves on submit.

```tsx
import { NowForm } from "@servicenow/nui-react";

<NowForm table="incident" sysId={sysId} />;
```

Styles come with the component. Importing from the package entry (or from a
component's subpath) pulls in that component's CSS as a side effect.

Every module except `@servicenow/nui-react/cx` is marked `"use client"`, so the
components can be rendered from React Server Components (for example, a Next.js App
Router page). Server code that calls a schema helper such as `labelOf` should import it
from `@servicenow/nui-core`, not from this package.

A `NowForm` with `NowField` children must be created inside a client component. Created
directly in a server component, the form doesn't recognize its `NowField` children: a
`selective` form renders no fields, and other forms ignore the field overrides.

## Documentation

Full API docs and worked examples: **[`docs/`](./docs/README.md)**.

- [NowForm](./docs/NowForm.md) — a record form, from a table or a JSON Schema.
- [NowField](./docs/NowField.md) — per-field overrides and custom rendering.
- [NowList](./docs/NowList.md) — a record list with server-side sorting, filtering, and paging.
- [Widgets](./docs/widgets.md) — decide which component renders a schema field.

Every primitive ([Button](./docs/Button.md), [Select](./docs/Select.md),
[Dialog](./docs/Dialog.md), [Typeahead](./docs/Typeahead.md), …) and every hook
([useGlideForm](./docs/useGlideForm.md), [useGlideList](./docs/useGlideList.md), …)
has a page of its own — see the [index](./docs/README.md).

## Import paths

Components are individually importable, so you only pay for what you render:

```ts
import { Button } from "@servicenow/nui-react/Button";
import { useGlideForm } from "@servicenow/nui-react/hooks/useGlideForm";
```

Prefer these subpath imports in apps that care about bundle size. The package entry
(`@servicenow/nui-react`) is a single module that pulls in every component and all of
their CSS, whichever ones you use.

Each entry point carries its own copy of the React contexts that connect components.
Import a provider and everything that reads it from the same entry: the package entry,
or `@servicenow/nui-react/unstyled`.

- `NowInstanceProvider` and the `NowForm`, `NowList` and hooks under it. A `NowList`
  imported from `@servicenow/nui-react/NowList` under a provider from
  `@servicenow/nui-react` ignores the provider and uses the same-origin defaults.
- `NowForm` and the `FieldWrapper`, `Input`, `Select`, `Textarea`, `Typeahead` or
  `useFieldA11y` a custom widget uses. Imported from their own subpaths, they lose the
  field's wiring: the label has no `for`, and the control has no `id`,
  `aria-describedby` or `aria-invalid`.

Every component also has an unstyled twin, for apps that bring their own CSS:

```ts
import { Button } from "@servicenow/nui-react/unstyled/Button";
```

## Contributing to the docs

The prose in `docs/` is hand-written. Everything between `MARKDOWN-AUTO-DOCS`
markers is generated — props and types tables from the source's TypeScript and
JSDoc, examples from `examples/`.

```bash
pnpm run docs:generate  # regenerate the tables and re-inject everything
pnpm run docs:check     # fail if the checked-in pages are stale
```

`docs/typedoc/` and `docs/generated/` are gitignored intermediates; the `.md` pages
are the committed artifact.

To change a props table, change the JSDoc in `src/`. To change an example, edit the
file in `examples/` — they're typechecked against the working tree by
`pnpm run typecheck`, so a doc example can't drift from the API without CI noticing.
