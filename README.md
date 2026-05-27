# `now-schema-ui`

Schema-driven, vanilla-JS custom elements for ServiceNow table UI. The first
component, `<now-schema-form>`, renders an edit form for any Glide table.

> **Full API reference:** [`AGENTS.md`](./AGENTS.md)
> **Architecture / design notes:** [`DESIGN.md`](./DESIGN.md)

## Use

```ts
import 'now-schema-ui'
import 'now-schema-ui/style.css'
```

```html
<now-schema-form table="incident" sys-id="46e8...">
  <now-schema-field name="number" read-only />
  <now-schema-field name="short_description" />
  <now-schema-field name="priority" widget="radio" />
</now-schema-form>
```

Attributes, events, decorators, escape hatch: [`AGENTS.md`](./AGENTS.md).
Prereqs (React 19, JSX types): [AGENTS.md → Consumer setup checklist](./AGENTS.md#consumer-setup-checklist).

## Examples

- [`examples/user-profile-app/`](./examples/user-profile-app) — now-sdk app
  rendering `<now-schema-form>` for `sys_user`.

## Library development

```bash
pnpm install
pnpm build
pnpm dev
```

pnpm is pinned via `packageManager`. Consumers can install with any package manager.

## License

UNLICENSED. Internal use only.
