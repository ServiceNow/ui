# `@servicenow/ui-react`

React components for schema-driven ServiceNow forms and lists, plus the design-system
primitives they're built from.

## Install

```bash
npm install @servicenow/ui-react
```

Requires React 19.

## Use

The shortest path: the form fetches the schema and the record, and saves on submit.

```tsx
import { NowForm } from "@servicenow/ui-react";

<NowForm table="incident" sysId={sysId} />;
```

Styles come with the component. A component's subpath (`@servicenow/nui-react/Button`)
imports that component's CSS as a side effect. The package entry imports every
component's CSS.

Every module except `@servicenow/ui-react/cx` is marked `"use client"`, so the
components can be rendered from React Server Components (for example, a Next.js App
Router page). Server code that calls a schema helper such as `labelOf` should import it
from `@servicenow/ui-sdk`, not from this package.

A `NowForm` with `NowField` children must be created inside a client component. Created
directly in a server component, the form doesn't recognize its `NowField` children: a
`selective` form renders no fields, and other forms ignore the field overrides.

## Documentation

Full API docs and worked examples: **[`docs/`](./docs/README.md)**.

- [NowForm](./docs/NowForm.md): a record form, from a table or a JSON Schema.
- [NowField](./docs/NowField.md): per-field overrides and custom rendering.
- [NowList](./docs/NowList.md): a record list over a table (sorted, filtered, grouped, and paged
  server-side), or over rows you supply.
- [Widgets](./docs/widgets.md): decide which component renders a schema field.

Every primitive ([Button](./docs/Button.md), [Select](./docs/Select.md),
[Dialog](./docs/Dialog.md), [Typeahead](./docs/Typeahead.md), …) and every hook
([useGlideForm](./docs/useGlideForm.md), [useGlideList](./docs/useGlideList.md), …)
has a page of its own. See the [index](./docs/README.md).

## Import paths

Components are individually importable, so you only pay for what you render:

```ts
import { Button } from "@servicenow/ui-react/Button";
import { useGlideForm } from "@servicenow/ui-react/hooks/useGlideForm";
```

Prefer these subpath imports in apps that care about bundle size. The package entry
(`@servicenow/ui-react`) is a single module that pulls in every component and all of
their CSS, whichever ones you use.

Each entry point carries its own copy of the React contexts that connect components.
Import a provider and everything that reads it from the same entry: the package entry,
or `@servicenow/ui-react/unstyled`.

- `NowInstanceProvider` and the `NowForm`, `NowList` and hooks under it. A `NowList`
  imported from `@servicenow/ui-react/NowList` under a provider from
  `@servicenow/ui-react` ignores the provider and uses the same-origin defaults.
- `NowForm` and the `FieldWrapper`, `Input`, `Select`, `Textarea`, `Typeahead` or
  `useFieldA11y` a custom widget uses. Imported from their own subpaths, they lose the
  field's wiring: the label has no `for`, and the control has no `id`,
  `aria-describedby` or `aria-invalid`.

Every component also has an unstyled twin, for apps that bring their own CSS:

```ts
import { Button } from "@servicenow/ui-react/unstyled/Button";
```

Each entry is bundled on its own, so React context isn't shared across entries. Import
`NowInstanceProvider` and the components and hooks under it from one barrel
(`@servicenow/nui-react`). See [Import paths](./docs/README.md#import-paths).

## Contributing to the docs

The prose in `docs/` is hand-written. Everything between `MARKDOWN-AUTO-DOCS`
markers is generated: props and types tables from the source's TypeScript and
JSDoc, examples from `examples/`.

```bash
pnpm run docs:generate  # regenerate the tables and re-inject everything
pnpm run docs:check     # fail if the checked-in pages are stale
```

`docs/typedoc/` and `docs/generated/` are gitignored intermediates; the `.md` pages
are the committed artifact.

To change a props table, change the JSDoc in `src/`. To change an example, edit the
file in `examples/`. `pnpm run typecheck` checks the examples against the working tree,
so a doc example can't drift from the API without CI noticing.
