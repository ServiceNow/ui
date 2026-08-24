# UI Components

Components for ServiceNow UI — React widgets, a terminal (Ink)
adapter, and the adapter-neutral core.

> Agent reference: [`AGENTS.md`](./AGENTS.md)

## Packages

| Package | Description |
|---|---|
| `@servicenow/react-components` | React adapter — `<NowForm>`, `<NowField>`, `<NowList>`, widget registry, Radix UI primitives |
| `@servicenow/ink-components` | Terminal adapter — same API as the React package, rendered with [Ink](https://github.com/vadimdemedes/ink) |
| `@servicenow/core-components` | Adapter-neutral primitives — widget registry, schema walkers, Glide loaders. Consumed by the adapters above; use directly only when authoring a new adapter |

## Use

```ts
import { NowForm, NowField } from '@servicenow/react-components'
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
<NowForm table="sys_user" sysId={sysId} />
```

Add `<NowField>` children for selective rendering or per-field overrides:

```tsx
<NowForm table="sys_user" sysId={sysId} selective>
    <NowField name="user_name" readOnly />
    <NowField name="email" placeholder="me@example.com" />
</NowForm>
```

```tsx
<NowForm table="sys_user" sysId={sysId}>
    <NowField name="priority" widget="radio" />
    <NowField
        name="status"
        render={({ value, setValue }) => <MyBadge value={value} onChange={setValue} />}
    />
</NowForm>
```

### Read-only & display mode

Make the whole form read-only with `readOnly` (a per-field `ui:readonly` or
`<NowField readOnly>` still wins, so individual fields can opt back into
editing):

```tsx
<NowForm table="sys_user" sysId={sysId} readOnly />
```

Read-only fields keep their field shape but can't be edited: text inputs stay
selectable/copyable, choice fields (select, radio) show the selected label as
plain text, and checkboxes expose `aria-readonly` rather than looking disabled.
A genuinely `disabled` field (`ui:disabled`) stays inert and greyed.

For a flat label/value view (no input chrome at all), use `displayMode`:

```tsx
<NowForm table="sys_user" sysId={sysId} displayMode="display" />
```

Both can be set per field too — `ui:readonly` / `ui:displaymode` in the UI
schema, or `<NowField readOnly>`.

### Schema-driven (BYO)

Skip table mode and supply schema + data directly. Submit wiring is yours.

```tsx
<NowForm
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
// submit(data)  — resolves with { status, fieldErrors, ... }; `'partial'` means
//                 the row was written but the server didn't keep every value
// submitError   — GlideWriteError | null; `.message` is safe to show a user
```

For manual Glide wiring without React (Vue / Angular / vanilla):

```ts
import { loadGlideForm, saveRecord } from '@servicenow/core-components'
// saveRecord throws a GlideWriteFailure when a rule or an ACL rejects the write,
// and reports status: 'partial' when the server stored something else.
// updateRecord / insertRecord / deleteRecord remain for a bare write.
// lower-level helpers:
import {
    formLayoutToJsonSchema,
    formLayoutToUiSchema,
    recordValuesToData,
    recordValuesToDisplayValues,
} from '@servicenow/core-components'
```

### Hosting outside the instance

Every request the library makes is written as an instance-relative path
(`/api/now/graphql`, …), which is correct inside a ServiceNow UI page: the
page's origin is the instance, and the session cookie plus `window.g_ck`
authenticate it. Hosted anywhere else — a standalone SPA, a dev server, a Node
CLI, another product's shell — point the library at the instance and tell it
how to authenticate:

```ts
import { configureInstance } from '@servicenow/react-components'

configureInstance({
    baseUrl: 'https://dev12345.service-now.com', // prefixed onto every request
    getAuthHeaders: async () => ({ Authorization: `Bearer ${await accessToken()}` }),
})
```

| Option | What it does |
|---|---|
| `baseUrl` | Prepended to every instance-relative path. An origin targets a remote instance; a relative prefix (`/sn-proxy`) targets a proxy on the page's own origin. Defaults to `''` — same origin. |
| `getAuthHeaders` | Auth headers for one request. Called (and awaited) per request, so a refreshed token takes effect on the next call. |
| `getUserToken` | The `X-UserToken` CSRF value, for a host that has an instance session but no `window.g_ck` to read. Left unset, the default transport reads `g_ck` and manages its own refresh. |
| `withCredentials` | Send cookies cross-origin. Off by default: a credentialed request is rejected outright by a server answering `Access-Control-Allow-Origin: *`, so it has to be opted into. |

Calls merge, so `baseUrl` and the auth hooks can be set from different places;
`configureInstance(null)` resets everything. Configure before the first
request.

`setHttpClient` sits one level below and replaces the transport itself, for a
consumer that needs its own (a cookie jar in Node, an interceptor stack, a test
double). A custom client receives base-resolved URLs and the resolved auth
headers, so the two compose — see
[`examples/user-profile-cli`](./examples/user-profile-cli/).

### Data from two instances on one page

`configureInstance` is page-wide. To show data from more than one instance,
wrap a subtree in `<NowInstanceProvider>` — components inside it read the
nearest provider:

```tsx
import { NowInstanceProvider, NowList } from '@servicenow/react-components'

<NowList table="incident" />                    {/* the configured default */}

<NowInstanceProvider instance={{ baseUrl: 'https://other.service-now.com', getAuthHeaders }}>
    <NowList table="incident" />                {/* the other instance */}
</NowInstanceProvider>
```

A provider's options **replace** the page-wide configuration rather than
layering onto it, so name the auth alongside the `baseUrl` — that's what keeps
one instance's credentials off another instance's requests. Writing the options
inline is fine: the value is stabilized by content, so a fresh object every
render doesn't refetch, while a refreshed token still takes effect. Changing
which instance a provider names *does* refetch its subtree, since the data on
screen belongs to the instance no longer selected.

`useInstanceOptions()` returns the resolved options for consumer code that
needs to reach the same instance as the components around it.

## Terminal (Ink)

`@servicenow/ink-components` exposes the same `<NowForm>`, `<NowField>`,
`<NowList>`, and Glide hooks as the React package, rendered for the terminal.
See [`examples/user-profile-cli`](./examples/user-profile-cli/) for a runnable
demo that lists records, drills into a row, and saves edits back to the instance.

```ts
import { NowForm, NowField } from '@servicenow/ink-components'
```

## Examples

For an interactive playground, run Storybook instead:
`pnpm --filter @servicenow/react-components storybook`. It includes a
live code editor and (in dev mode) a proxy to a real ServiceNow instance.

| App | What it shows |
|---|---|
| [`list-form-app`](./examples/list-form-app/) | `<NowList>` + `<NowForm>` side-by-side in a now-sdk app |
| [`incident-manager-app`](./examples/incident-manager-app/) | Incident workflow using table mode forms |
| [`user-profile-app`](./examples/user-profile-app/) | User profile editor in a now-sdk app |
| [`user-profile-cli`](./examples/user-profile-cli/) | Terminal CLI using `@servicenow/ink-components` |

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
