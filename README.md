# UI Components

Schema-driven components for ServiceNow UI — React widgets, a terminal (Ink)
adapter, and the adapter-neutral core.

> Agent reference: [`AGENTS.md`](./AGENTS.md)

## Packages

| Package | Description |
|---|---|
| `@servicenow/react-components` | React adapter — `<NowSchemaForm>`, `<NowSchemaField>`, `<NowList>`, widget registry, Radix UI primitives |
| `@servicenow/ink-components` | Terminal adapter — same API as the React package, rendered with [Ink](https://github.com/vadimdemedes/ink) |
| `@servicenow/slack-components` | Slack adapter — schema-driven Block Kit modals + [Bolt.js](https://slack.dev/bolt-js/) listeners |
| `@servicenow/core-components` | Adapter-neutral primitives — widget registry, schema walkers, Glide loaders. Consumed by the adapters above; use directly only when authoring a new adapter |

## Use

```ts
import { NowSchemaForm, NowSchemaField } from '@servicenow/react-components'
```

Styles inject automatically on import. For bundler-based consumers (Vite /
webpack) you can also import the emitted stylesheet — but skip this in
`now-sdk` apps where the SDK's asset pipeline rejects out-of-directory CSS:

```ts
import '@servicenow/react-components/style.css' // optional — not for now-sdk apps
```

### Glide-backed (table mode)

The shortest path: the form fetches schema + record, manages data state,
and saves on submit.

```tsx
<NowSchemaForm table="sys_user" sysId={sysId} />
```

Add `<NowSchemaField>` children for selective rendering or per-field overrides:

```tsx
<NowSchemaForm table="sys_user" sysId={sysId} selective>
    <NowSchemaField name="user_name" readOnly />
    <NowSchemaField name="email" placeholder="me@example.com" />
</NowSchemaForm>
```

```tsx
<NowSchemaForm table="sys_user" sysId={sysId}>
    <NowSchemaField name="priority" widget="radio" />
    <NowSchemaField
        name="status"
        render={({ value, setValue }) => <MyBadge value={value} onChange={setValue} />}
    />
</NowSchemaForm>
```

### Read-only & display mode

Make the whole form read-only with `readOnly` (a per-field `ui:readonly` or
`<NowSchemaField readOnly>` still wins, so individual fields can opt back into
editing):

```tsx
<NowSchemaForm table="sys_user" sysId={sysId} readOnly />
```

Read-only fields keep their field shape but can't be edited: text inputs stay
selectable/copyable, choice fields (select, radio) show the selected label as
plain text, and checkboxes expose `aria-readonly` rather than looking disabled.
A genuinely `disabled` field (`ui:disabled`) stays inert and greyed.

For a flat label/value view (no input chrome at all), use `displayMode`:

```tsx
<NowSchemaForm table="sys_user" sysId={sysId} displayMode="display" />
```

Both can be set per field too — `ui:readonly` / `ui:displaymode` in the UI
schema, or `<NowSchemaField readOnly>`.

### Schema-driven (BYO)

Skip table mode and supply schema + data directly. Submit wiring is yours.

```tsx
<NowSchemaForm
    schema={schema}
    ui={ui}
    data={data}
    onChange={setData}
    onSubmit={({ data, preventDefault }) => { preventDefault(); myApi.save(data) }}
/>
```

### Record list

`<NowList>` renders a Workspace-style table. In table mode it fetches the
record list automatically; in schema mode you drive it.

```tsx
import { NowList } from '@servicenow/react-components'

<NowList table="incident" columns={['number', 'short_description', 'state']} />
```

### Manual Glide wiring

For cases where you need to transform the schema before render or chain your
own logic around submit, use the exported hooks:

```tsx
import { useGlideForm, useGlideSubmit } from '@servicenow/react-components'

const { form, error, reload } = useGlideForm('sys_user', sysId)
// form?.schema — JSONSchema7
// form?.data   — current field values
// reload()     — re-fetch after an external save

const { submit, status, error: submitError } = useGlideSubmit('sys_user', sysId)
```

For manual Glide wiring without React (Vue / Angular / vanilla):

```ts
import { loadGlideForm, updateRecord } from '@servicenow/core-components'
// lower-level helpers:
import {
    formLayoutToJsonSchema,
    formLayoutToUiSchema,
    recordValuesToData,
    recordValuesToDisplayValues,
} from '@servicenow/core-components'
```

## Terminal (Ink)

`@servicenow/ink-components` exposes the same `<NowSchemaForm>`, `<NowSchemaField>`,
`<NowList>`, and Glide hooks as the React package, rendered for the terminal.
See [`examples/user-profile-cli`](./examples/user-profile-cli/) for a runnable
demo that lists records, drills into a row, and saves edits back to the instance.

```ts
import { NowSchemaForm, NowSchemaField } from '@servicenow/ink-components'
```

## Slack (Block Kit)

`@servicenow/slack-components` renders a schema as an interactive Slack modal
instead of a live component tree — Block Kit views are stateless JSON, so
there's no `<NowSchemaForm>` here. Register a form once, wire the Bolt
listeners once, then open the modal from a shortcut or slash command:

```ts
import { registerNowSchemaForm, registerSlackForm, openSchemaForm } from '@servicenow/slack-components'
import { App } from '@slack/bolt'

registerSlackForm('incident-quick-create', {
    schema, ui, title: 'New Incident',
    onSubmit: async ({ values }) => save(values),
})

const app = new App({ /* ... */ })
registerNowSchemaForm(app) // once, after every registerSlackForm call

app.command('/new-incident', async ({ ack, body, client }) => {
    await ack()
    await openSchemaForm(client, { triggerId: body.trigger_id, formId: 'incident-quick-create' })
})
```

Current widget catalog: `string`, `boolean`, `number`, `select`, `textarea`.
See `AGENTS.md` for the `SlackWidget` contract and the `private_metadata`
round-trip convention.

## Examples

For an interactive playground, run Storybook instead:
`pnpm --filter @servicenow/react-components storybook`. It includes a
live code editor and (in dev mode) a proxy to a real ServiceNow instance.

| App | What it shows |
|---|---|
| [`list-form-app`](./examples/list-form-app/) | `<NowList>` + `<NowSchemaForm>` side-by-side in a now-sdk app |
| [`incident-manager-app`](./examples/incident-manager-app/) | Incident workflow using table mode forms |
| [`user-profile-app`](./examples/user-profile-app/) | User profile editor in a now-sdk app |
| [`user-profile-cli`](./examples/user-profile-cli/) | Terminal CLI using `@servicenow/ink-components` |
| [`slack-incident-bot`](./examples/slack-incident-bot/) | Slack bot using `@servicenow/slack-components` — list + create incidents from Slack |

## Development

**Requirements:** Node ≥ 20.18 (`.nvmrc` pins 22), pnpm 9.

```bash
pnpm install        # one shot — workspace deps resolve via workspace:*
pnpm build          # → packages/{core,react,ink}/dist/
pnpm typecheck      # tsc --noEmit on each package
pnpm test           # unit tests (coverage) + interaction tests (browser)
pnpm lint           # Biome lint
pnpm format         # Biome format (writes)
pnpm ci             # build + typecheck + lint (no test)
```

Run an example app (requires a live ServiceNow instance and now-sdk credentials):

```bash
pnpm --filter list-form-app dev        # now-sdk dev server
pnpm --filter user-profile-cli start   # terminal CLI
```
