# Agent guide — `@servicenow/ui`

React components for schema-driven ServiceNow forms. Customize by editing
the JSON Schema, layering UI hints, or writing markup overrides — three
levels of escape hatch.

## Mental model

```
                  ┌──────────────────────────────┐
                  │  JSON Schema    (structure)   │
                  │  UI Schema      (hints/copy)  │
                  │  data           (values)      │
                  │  displayValues  (ref labels)  │
                  └──────────────┬───────────────┘
                                 │ props
                                 ▼
                       <NowForm>
                                 │
                  optional <NowField> children
                                 │
                  per field: pick widget (widgetKindOf + widgetMap)
                                 │
                                 ▼
                  React widget (default catalog or custom)
```

## API

### `<NowForm>`

Props split into two mutually-exclusive modes:

**Table mode** — form fetches schema + record and saves via Glide.

| Prop | Type | Required | Notes |
|---|---|---|---|
| `table` | `string` | yes | Glide table name. |
| `sysId` | `string` | yes | Record sys_id. |
| `actions` | `NowFormActionsConfig` | no | Everything about the footer — `submit`/`delete`/`cancel` config, `custom` actions, `onSuccess`/`onError`, `hideActions`. `actions.submit.onSubmit` runs **before** the default Glide save; the default fires after it resolves unless you call `preventDefault()`. `actions.submit.label` defaults to `"Save"`. See [Intercepting submit](#intercepting-submit). |
| `messageOptions` | `FormMessageOptions` | no | Where each kind of form message renders (`load` / `action` / `session`), and `onMessage` to observe, suppress or retarget one. `action.showDetail` adds the server's raw failure text, which names the business rule and its sys_id — off by default. |
| `selective` | `boolean` | no | Render only listed `<NowField>` children. |
| `className` | `string` | no | Extra class on the root. |
| `children` | `<NowField>` × N | no | Per-field overrides. |

**Schema mode** — BYO schema + data.

| Prop | Type | Required | Notes |
|---|---|---|---|
| `schema` | `JSONSchema7` | yes | Object schema. Properties become fields. |
| `ui` | `UISchema` | no | Per-field hints; `{ fields: { name: { 'ui:widget': ... } } }`. |
| `data` | `Record<string, unknown>` | controlled | Current values. Pair with `onChange`. |
| `defaultData` | `Record<string, unknown>` | uncontrolled | Initial values; form owns the state. |
| `onChange` | `(data, { field, value }) => void` | no | Fires on every edit. |
| `actions` | `NowFormActionsConfig` | no | `actions.submit.onSubmit` is wired to the default Save button; `preventDefault()` blocks the submit (no `onSuccess`, form stays dirty). See [Intercepting submit](#intercepting-submit). |
| `messageOptions` | `FormMessageOptions` | no | Where each kind of form message renders (`load` / `action` / `session`), and `onMessage` to observe, suppress or retarget one. |
| `displayValues` | `Record<string, string>` | no | Resolved labels (e.g. reference field display values). |
| `selective` | `boolean` | no | Render only listed `<NowField>` children. |
| `className` | `string` | no | Extra class on the root. |
| `children` | `<NowField>` × N | no | Overrides or field list. |

Mixing the two (e.g. `table` and `schema` both set) is a TS error.

### Intercepting submit

The form's default save (Glide save + reload in table mode) runs
**after** your `onSubmit` resolves, **unless** you call `preventDefault()`,
which blocks the submit: no save, no `onSuccess`, and the form stays dirty.
Async work in your handler is awaited first, so the default never
races your code.

```tsx
// 1) Validate, then let the default save run.
actions={{ submit: { onSubmit: async ({ data }) => {
    await validate(data)
    // default save fires after this resolves
}}}}

// 2) Stop the save when something's off.
actions={{ submit: { onSubmit: ({ data, preventDefault }) => {
    if (!data.user_name) {
        preventDefault()
        alert('User name is required')
    }
}}}}

// 3) Save it yourself: use schema mode (no default save) and don't call
//    preventDefault(), so the form marks itself clean and fires onSuccess.
<NowForm schema={schema} actions={{ submit: { onSubmit: async ({ data }) => {
    await myCustomFlow(data)
}}}} />

// 4) Notify after the save without writing your own chain — onSuccess fires
//    once the default save (or your own intercept) actually resolves.
actions={{
    onSuccess: (event) => {
        if (event.operation === 'submit') notify()
    },
}}
```

**Contract recap**

- The handler runs first; the default save runs after, unless prevented.
- Async handlers are awaited before the default fires.
- `preventDefault()` is idempotent and safe to call any number of times.
- If the handler throws, the default does **not** run and `submitError`
  shows on the form.
- The default save can also report a *partial* outcome — the row was written,
  but the server didn't keep every value it was sent. It surfaces that on the
  form itself; a chained `submit` has to check `status` (see 4 above).
- `preventDefault()` blocks the submit in both modes: no save, no
  `onSuccess`, and the form keeps its unsaved changes.

**To transform data before save** (e.g. normalize values, strip empty
strings, inject audit fields), use a schema-mode form and call
`useGlideSubmit`'s `submit` with the transformed data from `onSubmit`,
without calling `preventDefault()`. The default path doesn't expose a way
to mutate `data` in flight on purpose, to keep the contract above simple.

### `<NowField>`

Marker component — never renders itself. Read by `<NowForm>` for
selective mode or per-field overrides.

| Prop | Type | Effect |
|---|---|---|
| `name` | `string` | **Required.** JSON Schema property name. |
| `widget` | `string` | Force a widget — `'textarea'`, `'radio'`, `'password'`, or any custom widget you've registered. |
| `label` | `string` | Override field label. |
| `description` | `string` | Help text under the field. |
| `placeholder` | `string` | Input placeholder. |
| `readOnly` | `boolean` | Mark read-only. |
| `disabled` | `boolean` | Disable the field. |
| `rows` | `number` | Textarea row hint. |
| `uiOptions` | `UIOptions` | Escape hatch for raw UI Schema keys (`'ui:options'`, …). |
| `render` | `(ctx) => ReactNode` | Custom render. When set, all other props except `name` are ignored. |

### `render` context shape

```ts
type WidgetContext = {
    name: string
    schema: JSONSchema7
    ui?: UIOptions
    value: unknown
    setValue: (value: unknown, displayValue?: string) => void
    displayValue?: string
    required?: boolean
    errors?: string[]
    table?: string
    sysId?: string
    formData?: Record<string, unknown>
}
```

Editable widgets call `setValue` on user input — that propagates back into
the form's data and out via `onChange`.

### `<NowList>`

Renders a Glide record list as a table (sortable headers, per-column filter
row, optional grouping + pagination). Like `<NowForm>`, props split into
two mutually-exclusive modes.

**Table mode** — the list fetches its own rows from Glide.

| Prop | Type | Required | Notes |
|---|---|---|---|
| `table` | `string` | yes | Glide table name. The list fetches rows itself. |
| `query` | `string` | no | Encoded query (`sysparm_query`), e.g. `active=true`. |
| `columns` | `NowListColumn[]` | no | Order + overrides. Labels/types are inherited from the list layout when omitted. |
| `fields` | `string[]` | no | Restrict fetched fields. Defaults to the `columns` fields (+ `sys_id`). |
| `defaultSort` | `NowListSort` | no | Initial server-side sort; header clicks change it. Omit to follow the table's default order. |
| `defaultLimit` | `number` | no | Initial page size. Defaults to `50`. |
| `hidePagination` | `boolean` | no | Hide the pager footer and show only the first page. |
| `pageSizeOptions` | `number[]` | no | "Records per page" options. Defaults to `[10, 20, 50, 100]`. |
| `onColumnsChange` | `(columns, event) => void \| Promise<void>` | no | Fired when the user saves the "Edit columns" dialog (list actions menu, table mode only). By default NowList persists the selection itself (`saveListColumns` → PATCH `/api/now/ui/personalize_columns/{table}`), refetches, and renders it in place of `columns`, keeping each declared column's `render`, `width` and the rest. Call `event.preventDefault()` to take over persistence — `columns` then stays in control, so apply the new selection there. To build a custom picker instead of this dialog, call `fetchAvailableColumns` from `@servicenow/ui-sdk` directly. |

**Data mode** — BYO rows (already fetched / in memory). No Glide call.

| Prop | Type | Required | Notes |
|---|---|---|---|
| `records` | `ListRecord[]` | yes | Pre-fetched rows in `ListRecord` shape (below). |
| `columns` | `NowListColumn[]` | no | Omit to infer columns from the first row's `fields` (label = field name). |

**Common** (either mode):

| Prop | Type | Notes |
|---|---|---|
| `caption` | `React.ReactNode` | Accessible list title, shown above the table. |
| `onRowClick` | `(record: ListRecord) => void` | Makes rows interactive (click + keyboard). |
| `emptyMessage` | `React.ReactNode` | Shown when there are zero rows. Defaults to `"No records."`. |
| `defaultGroupBy` | `string` | Group rows by a field into collapsible sections. Server-side in table mode, client-side in data mode. |
| `hideFilter` | `boolean` | Drop the per-column filter row (shown by default). Opt out one column with `column.filterable: false`. |
| `className` | `string` | Extra class on the root. |

#### Record shape (data mode)

```ts
type ListRecord = {
    sysId: string
    fields: Record<string, { value: string; displayValue: string; link?: string }>
    displayValue?: string   // the record's display field
}
```

**A column's `field` is a key into `record.fields`, not a top-level property.**
Flat records are the most common mistake:

```tsx
// ✗ WRONG — cells render blank / the list throws
const records = [{ sysId: '1', number: 'INC0001', short_description: 'VPN down' }]

// ✓ RIGHT
const records = [{
    sysId: '1',
    fields: {
        number: { value: 'INC0001', displayValue: 'INC0001' },
        short_description: { value: 'VPN down', displayValue: 'VPN down' },
    },
}]
```

Cells show `displayValue` by default; set `column.raw` to show the stored
`value` instead.

#### `NowListColumn`

```ts
type NowListColumn = {
    field: string                                  // key into record.fields
    label?: React.ReactNode                        // defaults to the field name
    raw?: boolean                                  // show value instead of displayValue
    render?: (record: ListRecord, list: { reload(): void }) => React.ReactNode  // fully custom cell; list.reload() reloads in place
    width?: number | string
    align?: 'start' | 'center' | 'end'             // defaults to 'start'
    sortable?: boolean                             // table mode; default sortable
    groupable?: boolean
    filterable?: boolean
}
```

#### Examples

```tsx
// Data mode — supply rows + columns
<NowList
    records={records}
    columns={[
        { field: 'number', label: 'Number', width: 140 },
        { field: 'short_description', label: 'Short description' },
    ]}
    onRowClick={(r) => open(r.sysId)}
/>

// Table mode — the list fetches, sorts, filters, and pages itself
<NowList
    table="incident"
    query="active=true"
    columns={[
        { field: 'number', label: 'Number' },
        { field: 'short_description', label: 'Short description' },
        { field: 'priority', label: 'Priority' },
    ]}
    defaultSort={{ field: 'number', dir: 'desc' }}
    defaultGroupBy="priority"
/>
```

Need a non-table layout (cards, custom markup)? Skip `<NowList>` and call the
`useGlideList(table, { query, columns, groupBy, … })` hook directly — it returns
`{ records, columns, total, loading, error, … }` and lets you render your own.

## Precedence (highest wins)

For a single field's resolved widget choice + UI hints:

1. `<NowField render={...}>` — owns the entire field, bypasses widgets
2. Typed `<NowField>` props (`widget`, `placeholder`, `readOnly`, …)
3. `<NowField uiOptions={...}>` (escape hatch for raw UI Schema keys)
4. `ui.fields[name]` from the UI Schema prop
5. JSON Schema defaults (`type`, `format`, `oneOf`, `readOnly`, …)

For which instance a request goes to:

1. Explicit options passed to a core function (nested in parameters: `loadGlideForm({ table, sysId, instance })`)
2. The nearest `<NowInstanceProvider instance={...}>` — how React components pick
3. Built-ins — same origin, `window.g_ck`

Unlike the field list above, these do **not** layer: a config at any level
replaces the one below it outright rather than filling in its gaps. See
"Where requests go".

## Modes

### Default — schema-driven with optional overrides

Every property in the schema renders. `<NowField>` children layer
per-field tweaks on top:

```tsx
<NowForm schema={schema} data={data} onChange={setData}>
    <NowField name="priority" widget="radio" />
    <NowField name="description" widget="textarea" rows={6} />
</NowForm>
```

### Layout — sectioned multi-column rendering

When `ui.layout.sections` is populated, the form renders **section by
section**, each section as a `<fieldset>` with a multi-column grid
matching the layout's rows / cells:

```tsx
const ui = {
    layout: {
        sections: [
            {
                sysId: 'incident-overview',
                captionDisplay: 'Incident',
                rows: [
                    [{ fields: ['short_description'] }, { fields: ['state'] }],
                    [{ fields: ['description'] }],
                ],
            },
            // ...
        ],
    },
}

<NowForm schema={schema} ui={ui} data={data} onChange={setData} />
```

The Glide loader (`loadGlideForm` in table mode) populates this field
automatically from the instance's form view. In schema mode, you can
author it directly — useful for BYO schemas.

Fields appear in the order they show up in the layout. Fields referenced
in a section but missing from the schema log a warning and are skipped.
Fields present in the schema but absent from any section are not
rendered — the server's view rules already decided they shouldn't be
visible.

Selective mode (`selective` flag) **always** ignores layout — the markup
order is the layout there.

### Selective — markup is the field list

Only the listed fields render, in the order given:

```tsx
<NowForm schema={schema} data={data} onChange={setData} selective>
    <NowField name="user_name" readOnly />
    <NowField name="email" placeholder="me@example.com" />
</NowForm>
```

The schema is still required — it tells the form each listed field's type so
the right widget gets picked. `ui.layout` is ignored (the markup IS the layout).

### Custom render — bypass widgets entirely

```tsx
<NowForm schema={schema} data={data} onChange={setData}>
    <NowField
        name="status"
        render={({ value, setValue }) => (
            <MyChip value={value} onChange={setValue} />
        )}
    />
</NowForm>
```

## Glide loaders + hooks

In **table mode** the form does all of this for you. For more control, the
two hooks are exported from the React package:

```tsx
import { useGlideForm, useGlideSubmit } from '@servicenow/ui-react'

const { form, loading, error, reload } = useGlideForm('incident', sysId)
// form.schema, form.ui, form.data, form.displayValues, form.meta, ...
const { submit, status, error: submitError } = useGlideSubmit('incident', sysId)
// submit(data)  resolves with { status, fieldErrors, fieldWriteErrors, serverValues };
//               'partial' = written, but not every value was kept
// submitError   GlideWriteError | null — `.message` is safe to show a user,
//               `.detail` keeps the server's own text
```

For loaders without React (Vue/Angular adapters, raw scripts):

```ts
import { loadGlideForm, saveRecord } from '@servicenow/ui-sdk'
```

`saveRecord` is the write helper to reach for: it throws a `GlideWriteFailure`
when a rule or an ACL rejects the write, and reports `status: 'partial'` when the
server stored something other than what it was sent. `insertRecord` /
`updateRecord` / `deleteRecord` remain for a bare write with no reconciliation.

Lower-level primitives also exported from `@servicenow/ui-sdk`:
`fetchFormLayout`, `fetchFormData`, `formLayoutToJsonSchema`, `formLayoutToUiSchema`,
`recordValuesToData`, `recordValuesToDisplayValues`.

## Where requests go (base path + auth)

Every endpoint in `sdk/src/glide/api.ts` is written as an instance-relative
path and issued through one internal helper, `instanceRequest`. That helper
resolves the path against the base URL and attaches auth headers from the
passed instance options, so **a new endpoint gets both for free — call
`instanceRequest`, never `http.request` directly.**

Inside a ServiceNow UI page the defaults are already right: relative paths hit
the page's own origin, and `sn-http-request` authenticates them with the session
cookie and `window.g_ck`. Hosted anywhere else, pass instance options:

```ts
import { loadGlideForm } from '@servicenow/ui-sdk'

const form = await loadGlideForm('sys_user', sysId, {
  instance: {
    baseUrl: 'https://dev12345.service-now.com',           // or '/sn-proxy'
    getAuthHeaders: async () => ({ Authorization: `Bearer ${await token()}` }),
    getUserToken: () => myCsrfToken,   // only when there's no window.g_ck
    withCredentials: true,             // only for cookie auth cross-origin
  }
})
```

Both auth hooks run per request (and are awaited), which is what makes a
rotating token work — nothing is captured at call time. `resolveInstanceUrl(path, instance)`
is exported for consumers that need to build a related URL (an attachment link,
say) the same way.

Three deliberate non-defaults, worth not "fixing":

- `withCredentials` is **not** implied by a cross-origin `baseUrl`. A
  credentialed request is rejected outright by a server answering
  `Access-Control-Allow-Origin: *`, so defaulting it on would break
  token-authenticated setups that work today.
- An unset `getUserToken` sends **no** `X-UserToken` header. The default
  transport reads `window.g_ck` itself and then refreshes-and-retries on a 401;
  sending our own header every request would re-pin it to the page-load value.
- `getAuthHeaders` wins over `getUserToken` on a collision.

`httpClient` is the layer below — it replaces the transport, for a consumer
that needs its own (a Node cookie jar, an interceptor stack, a test double).
Base path and auth still apply, so a custom client receives already-resolved
URLs and the resolved headers. Its `request` must resolve `{ data: <parsed body> }`
(an `SnHttpResponse`), as axios and `sn-http-request` do, never the bare body: a
client that resolves the body makes the call reject with an error that says so.
Pass `{ instance: { httpClient } }` to API calls — see
[`examples/ink/user-profile-cli`](./examples/ink/user-profile-cli/) for a minimal
fetch-based client.

### Two instances on one page

`<NowInstanceProvider>` scopes instance options to a subtree:

```tsx
<NowList table="incident" />                    // → built-in defaults (same origin)

<NowInstanceProvider instance={{ baseUrl: instanceB, getAuthHeaders: authB }}>
  <NowList table="incident" />                  // → B
</NowInstanceProvider>
```

Every hook reads the nearest provider via `useInstanceOptions()` and forwards
the result to core as the `instance` parameter. Two rules to preserve when
touching this:

- **A provider replaces, it doesn't merge.** No inheriting an outer provider's
  `getAuthHeaders` for a different `baseUrl` — that's instance A's token on a
  request to instance B. Same reason explicit options passed to a core function
  fill their gaps from the built-in defaults, not from an outer provider.
- **The provider stabilizes its own value.** A consumer writing
  `instance={{ baseUrl, getAuthHeaders: () => … }}` inline hands over a new
  object with a new closure every render. The provider keys its context value
  on the comparable options plus whether each hook is *present*, and routes the
  hooks through a ref — so identity churn doesn't refetch, while a rotated token
  still reaches the newest closure. Don't "simplify" that memo into passing
  `instance` straight through; it's a refetch loop.

Core stays React-free, so the context read happens only in the adapter: hooks
resolve it and pass a plain object down. Ink's hooks don't take an instance
today — they fall back to the module config, which is right for a CLI; a
terminal app that needs scoping calls the core loaders directly.

## Detecting unsaved changes (dirty check)

`<NowForm>` tracks whether the current values differ from a baseline —
the record as loaded (table mode) or as last successfully submitted (schema
mode) — and publishes it via its own hook, separate from the action bar:

```tsx
import { useFormDirty } from '@servicenow/ui-react'

function CancelButton() {
    const { isDirty, dirtyFields } = useFormDirty() ?? {}
    // gate a router transition, a custom Cancel confirm, etc.
}
```

`useFormDirty()` must be called from inside `<NowForm>` (or under a
`<NowFormProvider>` wrapping it — the same provider `<NowFormActions>` binds
to for an external action bar; dirty state and the action bar are
independent APIs, but share one wrapper) — it returns `null` otherwise.
`isDirty` resets automatically after a successful save; it stays `true` if
the submit handler throws.

This library has no router dependency, so gating in-app navigation (e.g. a
route change) is left to the consumer — combine `isDirty` with your router's
own blocker:

```tsx
const { isDirty } = useFormDirty() ?? {}
const blocker = useBlocker(isDirty ?? false) // react-router
```

`dirtyFields` covers values the form itself derived, not just the ones the
user typed into: a field recomputed by a data lookup (incident `priority`,
say) is reported dirty too, since it no longer matches the loaded record.

Two standalone hooks are exported for BYO (schema mode) forms that manage
their own data outside `<NowForm>` (internally, `<NowForm>` marks
dirty fields incrementally as each change lands rather than by calling
`useDirtyCheck`, to avoid a whole-form diff on every keystroke):

- `useDirtyCheck(baseline, current)` — returns `{ isDirty, dirtyFields }` by
  comparing two data objects per field (JSON-compared, so array/object values
  aren't dirty just because the reference changed).
- `useBeforeUnload(isDirty)` — warns via the browser's native confirm before a
  tab close/reload while `isDirty` is `true`. `<NowForm>` wires this
  internally, so it already guards a hard refresh; it has no effect on
  in-app navigation.

### Extension keyword

Reference fields come back tagged with the custom JSON Schema keyword:

```json
{ "type": "string", "x-snc-reference": { "table": "sys_user", "displayField": "name" } }
```

`widgetKindOf` maps any field with `x-snc-reference` to the bundled `reference`
widget (see [Widgets](#widgets)). In table mode it is a typeahead that searches the
referenced table and stores the picked record's sys_id. In schema mode, or when the
field is read-only or disabled, it renders a read-only `Input` that shows the display
label, and falls back to the value when there is no display label.

## Widgets

Each field renders the first match of:

1. `<NowField render>`.
2. A `<NowForm widgetMap>` entry — keyed by the field's `ui:widget` name when it
   has one, else by its `format`, then its `type`.
3. The built-in widget, in this order:

| Schema / UI | Widget |
|---|---|
| `'x-snc-reference' in schema` | reference |
| `'ui:widget'` of `password` / `textarea` (strings), `radio` (with options) | password / textarea / radio |
| string with `maxLength > 255`, no `ui:widget` | textarea |
| `format` of `date` / `date-time` / `time` / `email` / `uri` \| `url` (strings) | date / datetime / time / email / url |
| `type: 'boolean'` (even with an `enum`) | boolean |
| has `oneOf` or `enum` | select |
| `type` of `number` \| `integer` / `string` | number / string |
| anything else | fallback |

The order lives in `widgetKindOf` (`@servicenow/ui-sdk`); each adapter maps the
returned kind to its own component.

### Add a custom widget

```tsx
import { FieldWrapper, NowForm, type ReactWidget } from '@servicenow/ui-react'

const rating: ReactWidget = (ctx) => (
    <FieldWrapper ctx={ctx}>
        <input
            type="range"
            min={1}
            max={5}
            value={String(ctx.value ?? 3)}
            onChange={(e) => ctx.setValue(Number(e.target.value))}
        />
    </FieldWrapper>
)

<NowForm
    schema={schema}
    ui={{ fields: { score: { 'ui:widget': 'rating' } } }}
    widgetMap={{ rating }}
/>
```

`FieldWrapper` generates the field's `id`/label association and its hint text, but a
bare `<input>` like the one above still needs `id`/`aria-describedby`/`aria-invalid`
wired by hand — `useFieldA11y()` (also from `@servicenow/ui-react`) returns
that field's `{ id, describedBy, invalid }`, or `null` outside a field. `Input`,
`Textarea`, `Select`, and `Typeahead` already consume it themselves, so a custom
widget built from one of those needs no extra wiring at all.

### Replace a built-in widget

Key `widgetMap` by `type` or `format` to swap the bundled widgets for a design
system (Shoelace, Web Awesome, your own) without forking the library:

```tsx
<NowForm schema={schema} widgetMap={{ string: ShoelaceInput, date: ShoelaceDatePicker }} />
```

`widgetMap` is per form — define it once and pass it to every `<NowForm>` that
should use it.

## Packages

The repo is a pnpm workspace publishing three packages on lockstep versions.

| Package / entry | What it is | When to depend on it |
|---|---|---|
| `@servicenow/ui-react` | Styled React adapter — `<NowForm>`, `<NowField>`, all base components, built-in widgets. CSS injected as side effects. | All React consumers who want default styles. |
| `@servicenow/ui-react/unstyled` | Same components, zero CSS. Consumers bring their own styles. | BYO design system. |
| `@servicenow/ui-sdk` | `widgetKindOf`, `walkSchema`, `labelOf`, Glide loaders (`loadGlideForm`, `fetchFormLayout`, transforms, coerce), … | Authors of new adapters (Vue, Angular, etc.) |
| `@servicenow/ui-ink` | Ink (terminal) adapter — `<NowForm>`, `<NowField>` for CLI apps. Private for now: not published to npm. | Terminal/CLI consumers. |

`core` is a transitive dependency of `react` and `glide` — you usually don't
depend on it directly unless you're writing a new adapter.

Lockstep means one version, set in one place: `pnpm version:set <version>` from
the repo root rewrites all three `package.json` files together. Bumping a single
package's version by hand is what drifts them apart. Nothing needs re-pinning
afterwards — the cross-package dependencies are all `workspace:^`.

## Styled vs. unstyled components

Every UI primitive (Button, Input, Select, Dialog, …) exists in two
variants, sharing the same React code but differing in CSS:

| Variant | Import path | CSS |
|---|---|---|
| **Styled** | `@servicenow/ui-react` or `@servicenow/ui-react/Button` | Each component imports its own `.css` file as a side effect. Tokens use `--ds-*` custom properties. |
| **Unstyled** | `@servicenow/ui-react/unstyled` or `@servicenow/ui-react/unstyled/Button` | No CSS imports. Consumers supply all styles. |

### File layout

```
packages/react/src/
  index.ts                          ← styled barrel (re-exports everything)
  unstyled.ts                       ← unstyled barrel (re-exports everything)
  components/
    Button.tsx                      ← import "./Button.css"; export * from "./unstyled/Button"
    Button.css                      ← design-token styles for Button
    unstyled/
      Button.tsx                    ← actual React component (no CSS import)
      Button.test.tsx
```

Styled wrappers are one-liners: import the CSS, re-export the unstyled
module. The `tsup` build has two passes:

1. **Styled build** — uses `rewriteToStyled` esbuild plugin so
   cross-component imports within `unstyled/` resolve to the styled
   wrappers (pulling in CSS transitively).
2. **Unstyled build** — no rewriting; imports stay within `unstyled/`,
   so output is CSS-free.

### Adding a new component

Checklist when creating a new UI primitive:

1. **Create the unstyled component** at
   `src/components/unstyled/NewThing.tsx`. Export the component and its
   props interface.
2. **Create the CSS** at `src/components/NewThing.css`. Use `--ds-*`
   tokens and `ds-` prefixed class names.
3. **Create the styled re-export** at `src/components/NewThing.tsx`:
   ```ts
   import "../tokens.css";
   import "./NewThing.css";
   export * from "./unstyled/NewThing";
   ```
   The tokens import is what defines the `--ds-*` values; the component CSS
   doesn't import them itself.
4. **Add to the `components` array** in `tsup.config.ts` — this drives
   both the styled and unstyled per-component entry points.
5. **Add to both barrel files** — `src/index.ts` (styled) and
   `src/unstyled.ts`. Keep exports sorted alphabetically by source path
   (Biome enforces this).
6. **Rebuild** — `pnpm run build` in `packages/react`.

### Styling conventions

All classes use the `ds-` prefix. All library CSS is in `@layer ui` (added at
build time by `packages/react/scripts/css-layer.mts`), so unlayered consumer
CSS overrides it with a single class. See "Overriding styles" in
`packages/react/docs/README.md`.

Each field wrapper carries `data-field="<name>"` for per-field targeting:

```css
.now-schema-form [data-field="priority"] { background: #fff7ed; }
```

### Sizing & scrolling for tall forms

```css
.form-host {
    height: 400px;       /* or `flex: 1; min-height: 0;` */
    overflow-y: auto;
}
```

The form root is `display: flex` — drop in `display: grid` from your own
stylesheet for multi-column layouts.

## Anti-patterns

- ❌ Don't mutate `schema` or `ui` in place — assign new objects so React picks up the change.
- ❌ Don't put data fetching inside a widget. Fetch outside, pass `data` in.
- ❌ Don't pass both `data` and `defaultData` — pick controlled or uncontrolled.
- ❌ Don't rely on field order for selective mode in non-deterministic children — use explicit `<NowField>` siblings, not mapped lists.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Form renders unstyled | Using unstyled entry point without custom styles, or styled package not built. | Import from `@servicenow/ui-react` (styled) or supply your own CSS. |
| `<NowField>` ignored | Not a direct child of `<NowForm>`. | Move it up — only top-level children are scanned. |
| Edits don't show up | Controlled but no `onChange`. | Either add `onChange`, or switch to `defaultData`. |
| Reference field shows raw sys_id | `displayValues` not provided. | Pass `displayValues` from `loadGlideForm`. |
| Build error: `Could not load .../dist/...` | Library hasn't been built. | `pnpm build` at the workspace root. |

## Pull requests

Write each pull request title as `type(scope): summary`, such as
`fix(react): keep dependent choices correct after a field remounts`. Add `!`
after the type for a breaking change. The title sets the release notes
section. [`CONTRIBUTING.md`](./CONTRIBUTING.md) lists the types.
