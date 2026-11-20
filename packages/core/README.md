# `@servicenow/nui-core`

Adapter-neutral primitives for `@servicenow/nui`: JSON Schema widget resolution, schema helpers,
validation, and ServiceNow instance requests. The framework bindings
[`@servicenow/nui-react`](../react/README.md) and [`@servicenow/nui-ink`](../ink/README.md) are built
on it.

## Install

```bash
npm install @servicenow/nui-core
```

Most apps don't install this directly. Install it alongside a binding when you need to customize field
widgets, add validation rules, or build a custom list filter row.

## Documentation

See the [docs index](./docs/README.md):

- [Form API](./docs/form-api.md): load, save, insert, update and delete one record.
- [List API](./docs/list-api.md): paging, sorting, grouping and filtering a record list.
- [Glide Config](./docs/config.md): where instance requests go, and how they are authenticated.
- [Schema Helpers](./docs/schema.md): the widget and context contract.
- [Validation Engine](./docs/engine.md): the engine and its rule building blocks.
