# `@servicenow/now-schema-ui`

Schema-driven components for ServiceNow UI.

> Agent reference: [`AGENTS.md`](./AGENTS.md)

## Use

```ts
import { NowSchemaForm, NowSchemaField } from '@servicenow/now-schema-ui-react'
import '@servicenow/now-schema-ui-react/style.css'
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

For manual Glide wiring (e.g. transforming the schema before render), use
the hooks:

```tsx
import { useGlideForm, useGlideSubmit } from '@servicenow/now-schema-ui-react'

const { schema } = useGlideForm('sys_user', sysId)
const { submit } = useGlideSubmit('sys_user', sysId)
```

## Development

```bash
pnpm install        # one shot — workspace deps resolve via workspace:*
pnpm build          # → packages/{core,react,glide}/dist/
pnpm typecheck      # tsc --noEmit on each package
pnpm playground     # JSON-editing playground on :5174
```
