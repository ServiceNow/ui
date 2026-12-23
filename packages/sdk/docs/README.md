# `@servicenow/ui-sdk` docs

Each page covers one topic. TypeDoc generates the function signatures and
type tables from source (see `../scripts/docs-json-to-markdown.mts`), so
they cannot drift from the code the way a hand-copied reference can.

This reference is for a `@servicenow/ui-react` app that also imports
`@servicenow/ui-sdk` directly. Use it to customize `NowForm`'s field
widgets, add validation rules, or build a custom list filter row.

This reference leaves out lower-level plumbing: wire-format helpers,
transport internals, and duplicate or legacy exports. That code still
exists for adapter authors who build a new framework binding. They can read
it from source.

## Instance requests (ServiceNow-specific)

- [Form API](./form-api.md) — read/write one record: load, save, insert, update, delete, data lookups, UI actions, reference lookups, write errors.
- [List API](./list-api.md) — read a record list: paging, sorting, grouping, per-column filtering, choice options, available columns.
- [Glide Config](./config.md) — where instance requests go, and how they are authenticated.

## Schema & widgets

- [Schema Helpers](./schema.md) — the widget/context contract, the pure functions for reading label/hint/readOnly/options from it, and reference-field schema extensions.

## Validation

- [Validation Engine](./engine.md) — the engine, its rule building blocks, and the field-spec/UI-schema shapes they work with.
