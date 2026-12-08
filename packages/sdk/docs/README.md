# `@servicenow/ui-sdk` docs

One page per topic. Function signatures and type tables are generated from
source via TypeDoc — see `../scripts/docs-json-to-markdown.mts` — so they
can't drift the way a hand-transcribed reference can.

This is the surface meant for a `@servicenow/ui-react` app that
also imports `@servicenow/ui-sdk` directly — to customize
`NowForm`'s field widgets, add validation rules, or build a custom list
filter row. Lower-level plumbing (wire-format helpers, transport internals,
duplicate/legacy exports) is intentionally left out of this reference; it
still exists for adapter authors building a new framework binding, who can
read it from source.

## Instance requests (ServiceNow-specific)

- [Form API](./form-api.md) — read/write one record: load, save, insert, update, delete, data lookups, UI actions, reference lookups, write errors.
- [List API](./list-api.md) — read a record list: paging, sorting, grouping, per-column filtering, choice options, available columns.
- [Glide Config](./config.md) — where instance requests go, and how they are authenticated.

## Schema & widgets

- [Schema Helpers](./schema.md) — the widget/context contract, the pure functions for reading label/hint/readOnly/options from it, and reference-field schema extensions.

## Form & list models

- [Form Model](./form-model.md) — the framework-neutral form: messages and their placements, action bars, field resolution, dirty tracking, save outcomes.
- [List Model](./list-model.md) — the pure list view: grouping, paging, sorting, columns, filters, status text.
- [Controllers](./controllers.md) — stateful `getState`/`subscribe` controllers (record load/save/delete, list loading, reference search, the form submit pipeline) that each adapter binds to its own reactivity.

## Validation

- [Validation Engine](./engine.md) — the engine, its rule building blocks, and the field-spec/UI-schema shapes they work with.
