# `now-schema-ui`

Schema-driven, vanilla-JS custom elements for ServiceNow table UI. The first
component, `<now-schema-form>`, renders an edit form from any JSON Schema.

No React. No JSONForms. No build-time framework — just custom elements,
DOM, and CSS that you can use from anywhere.

> Agent reference: [`AGENTS.md`](./AGENTS.md)

## Use

```ts
import 'now-schema-ui'             // registers <now-schema-form>
import 'now-schema-ui/style.css'   // default styles
```

```js
const form = document.querySelector('now-schema-form')
form.schema = { type: 'object', properties: { title: { type: 'string' } } }
form.ui    = { fields: { title: { 'ui:placeholder': 'Enter title…' } } }
form.data  = { title: 'Hello' }
form.addEventListener('now-schema-form:change', e => console.log(e.detail.data))
```

For a Glide-backed form:

```ts
import { loadGlideSchema, loadGlideRecord } from 'now-schema-ui/glide'

const { schema, ui, meta } = await loadGlideSchema('sys_user')
const { data, displayValues } = await loadGlideRecord('sys_user', sysId, { meta })
form.schema = schema; form.ui = ui; form.data = data; form.displayValues = displayValues
```

## Examples

- [`examples/user-profile-app/`](./examples/user-profile-app) — now-sdk app
  showing four customization patterns: default, schema-filtered, UI overrides,
  bring-your-own schema.
- [`smoke-test/`](./smoke-test) — standalone widget gallery served by
  `pnpm smoke` at `localhost:5174`.

## Library development

```bash
pnpm install
pnpm build       # → dist/index.{js,css,d.ts} + dist/glide.{js,d.ts}
pnpm dev         # watch
pnpm smoke       # widget gallery on :5174
```

## License

UNLICENSED. Internal use only.
