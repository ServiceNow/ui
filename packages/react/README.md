# `@servicenow/react-components`

React components for schema-driven ServiceNow table forms — plus the design-system
primitives they're built from.

## Install

```bash
npm install @servicenow/react-components
```

Requires React 18 or 19.

## Use

The shortest path: the form fetches the schema and the record, and saves on submit.

```tsx
import { NowSchemaForm } from "@servicenow/react-components";

<NowSchemaForm table="incident" sysId={sysId} />;
```

Styles come with the component. Importing from the package entry (or from a
component's subpath) pulls in that component's CSS as a side effect.

## Documentation

Full API docs and worked examples: **[`docs/`](./docs/README.md)**.

- [NowSchemaForm](./docs/NowSchemaForm.md) — a record form, from a table or a JSON Schema.
- [NowSchemaField](./docs/NowSchemaField.md) — per-field overrides and custom rendering.
- [NowList](./docs/NowList.md) — a record list with server-side sorting, filtering, and paging.
- [Widget registry](./docs/registry.md) — decide which component renders a schema field.

Every primitive ([Button](./docs/Button.md), [Select](./docs/Select.md),
[Dialog](./docs/Dialog.md), [Typeahead](./docs/Typeahead.md), …) and every hook
([useGlideForm](./docs/useGlideForm.md), [useGlideList](./docs/useGlideList.md), …)
has a page of its own — see the [index](./docs/README.md).

## Import paths

Components are individually importable, so you only pay for what you render:

```ts
import { Button } from "@servicenow/react-components/Button";
import { useGlideForm } from "@servicenow/react-components/hooks/useGlideForm";
```

Every component also has an unstyled twin, for apps that bring their own CSS:

```ts
import { Button } from "@servicenow/react-components/unstyled/Button";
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
