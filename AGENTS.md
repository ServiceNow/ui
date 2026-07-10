# Agent guide — `@servicenow/ui-components`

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
                       <NowSchemaForm>
                                 │
                  optional <NowSchemaField> children
                                 │
                  per field: dispatch widget (tester rank)
                                 │
                                 ▼
                  React widget (default catalog or custom)
```

## API

### `<NowSchemaForm>`

Props split into two mutually-exclusive modes:

**Table mode** — form fetches schema + record and saves via Glide.

| Prop | Type | Required | Notes |
|---|---|---|---|
| `table` | `string` | yes | Glide table name. |
| `sysId` | `string` | yes | Record sys_id. |
| `onSubmit` | `({ data, preventDefault }) => void \| Promise<void>` | no | Runs **before** the default Glide save. Default fires after your handler resolves unless you call `preventDefault()`. See [Intercepting submit](#intercepting-submit). |
| `submitLabel` | `string` | no | Save-button text. Defaults to `"Save"`. |
| `selective` | `boolean` | no | Render only listed `<NowSchemaField>` children. |
| `className` | `string` | no | Extra class on the root. |
| `children` | `<NowSchemaField>` × N | no | Per-field overrides. |

**Schema mode** — BYO schema + data.

| Prop | Type | Required | Notes |
|---|---|---|---|
| `schema` | `JSONSchema7` | yes | Object schema. Properties become fields. |
| `ui` | `UISchema` | no | Per-field hints; `{ fields: { name: { 'ui:widget': ... } } }`. |
| `data` | `Record<string, unknown>` | controlled | Current values. Pair with `onChange`. |
| `defaultData` | `Record<string, unknown>` | uncontrolled | Initial values; form owns the state. |
| `onChange` | `(data, { field, value }) => void` | no | Fires on every edit. |
| `onSubmit` | `({ data, preventDefault }) => void \| Promise<void>` | no | Wired to the default Save button. `preventDefault` is a no-op in BYO mode (no default save). See [Intercepting submit](#intercepting-submit). |
| `submitLabel` | `string` | no | Save-button text. |
| `displayValues` | `Record<string, string>` | no | Resolved labels (e.g. reference field display values). |
| `selective` | `boolean` | no | Render only listed `<NowSchemaField>` children. |
| `className` | `string` | no | Extra class on the root. |
| `children` | `<NowSchemaField>` × N | no | Overrides or field list. |

Mixing the two (e.g. `table` and `schema` both set) is a TS error.

### Intercepting submit

The form's default save (Glide save + reload in table mode) runs
**after** your `onSubmit` resolves, **unless** you call `preventDefault()`.
Async work in your handler is awaited first, so the default never
races your code.

```tsx
// 1) Validate, then let the default save run.
onSubmit={async ({ data }) => {
    await validate(data)
    // default save fires after this resolves
}}

// 2) Stop the save when something's off.
onSubmit={({ data, preventDefault }) => {
    if (!data.user_name) {
        preventDefault()
        alert('User name is required')
    }
}}

// 3) Replace the default entirely.
onSubmit={({ data, preventDefault }) => {
    preventDefault()
    myCustomFlow(data)
}}

// 4) Notify after the save by waiting for the default — chain via
//    useGlideSubmit if you need explicit ordering.
const { submit } = useGlideSubmit('sys_user', sysId)
onSubmit={async ({ data, preventDefault }) => {
    preventDefault()
    await submit(data)
    await notify(data)
}}
```

**Contract recap**

- The handler runs first; the default save runs after, unless prevented.
- Async handlers are awaited before the default fires.
- `preventDefault()` is idempotent and safe to call any number of times.
- If the handler throws, the default does **not** run and `submitError`
  shows on the form.
- In schema mode (BYO) there is no default save, so `preventDefault()`
  is a no-op.

**To transform data before save** (e.g. normalize values, strip empty
strings, inject audit fields), call `preventDefault()` and invoke
`useGlideSubmit`'s `submit` with the transformed data — the default
path doesn't expose a way to mutate `data` in flight on purpose, to
keep the contract above simple.

### `<NowSchemaField>`

Marker component — never renders itself. Read by `<NowSchemaForm>` for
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
type NowSchemaFieldRenderContext = {
    name: string
    schema: JSONSchema7
    ui?: UIOptions
    value: unknown
    setValue: (value: unknown) => void
    displayValue?: string
    required?: boolean
}
```

Editable widgets call `setValue` on user input — that propagates back into
the form's data and out via `onChange`.

## Precedence (highest wins)

For a single field's resolved widget choice + UI hints:

1. `<NowSchemaField render={...}>` — owns the entire field, bypasses widgets
2. Typed `<NowSchemaField>` props (`widget`, `placeholder`, `readOnly`, …)
3. `<NowSchemaField uiOptions={...}>` (escape hatch for raw UI Schema keys)
4. `ui.fields[name]` from the UI Schema prop
5. JSON Schema defaults (`type`, `format`, `oneOf`, `readOnly`, …)

## Modes

### Default — schema-driven with optional overrides

Every property in the schema renders. `<NowSchemaField>` children layer
per-field tweaks on top:

```tsx
<NowSchemaForm schema={schema} data={data} onChange={setData}>
    <NowSchemaField name="priority" widget="radio" />
    <NowSchemaField name="description" widget="textarea" rows={6} />
</NowSchemaForm>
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

<NowSchemaForm schema={schema} ui={ui} data={data} onChange={setData} />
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
<NowSchemaForm schema={schema} data={data} onChange={setData} selective>
    <NowSchemaField name="user_name" readOnly />
    <NowSchemaField name="email" placeholder="me@example.com" />
</NowSchemaForm>
```

The schema is still required — it tells the form each listed field's type so
the right widget gets picked. `ui.layout` is ignored (the markup IS the layout).

### Custom render — bypass widgets entirely

```tsx
<NowSchemaForm schema={schema} data={data} onChange={setData}>
    <NowSchemaField
        name="status"
        render={({ value, setValue }) => (
            <MyChip value={value} onChange={setValue} />
        )}
    />
</NowSchemaForm>
```

## Glide loaders + hooks

In **table mode** the form does all of this for you. For more control, the
two hooks are exported from the React package:

```tsx
import { useGlideForm, useGlideSubmit } from '@servicenow/react-components'

const { schema, record, error } = useGlideForm('incident', sysId)
const { submit, status, error: submitError } = useGlideSubmit('incident', sysId)
```

For loaders without React (Vue/Angular adapters, raw scripts):

```ts
import { loadGlideSchema, loadGlideRecord, updateRecord } from '@servicenow/core-components'
```

Lower-level primitives also exported from `@servicenow/core-components`:
`fetchTableMeta`, `fetchRecord`, `glideMetaToJsonSchema`, `glideMetaToUiSchema`,
`recordToData`, `recordToDisplayValues`.

### Extension keyword

Reference fields come back tagged with the custom JSON Schema keyword:

```json
{ "type": "string", "x-snc-reference": { "table": "sys_user", "displayField": "name" } }
```

The bundled `reference` widget picks these up by tester (rank 50) and renders
a read-only display with the resolved `displayValue`.

## Widget registry

Tester-based dispatch. Each widget declares a tester that takes the field's
schema + UI options and returns a rank or `false`. Highest rank wins.

Default widgets:

| Widget | Match | Rank |
|---|---|---|
| string | `type === 'string'` | 1 |
| boolean | `type === 'boolean'` | 5 |
| number | `type === 'number' \| 'integer'` | 5 |
| select | has `oneOf` or `enum` | 5 |
| date | `format === 'date'` | 10 |
| datetime | `format === 'date-time'` | 10 |
| email | `format === 'email'` | 10 |
| url | `format === 'uri' \| 'url'` | 10 |
| password | `'ui:widget' === 'password'` | 20 |
| textarea | `'ui:widget' === 'textarea'` | 20 |
| radio | `'ui:widget' === 'radio'` (with options) | 20 |
| reference | `'x-snc-reference' in schema` | 50 |
| fallback | `*` | 0 |

### Register a custom widget

```tsx
import { registerWidget, matchUiWidget, FieldWrapper } from '@servicenow/react-components'

registerWidget({
    tester: matchUiWidget('rating'),
    widget: (ctx) => (
        <FieldWrapper ctx={ctx}>
            <input
                type="range"
                min={1}
                max={5}
                value={String(ctx.value ?? 3)}
                onChange={(e) => ctx.setValue(Number(e.target.value))}
            />
        </FieldWrapper>
    ),
})
```

### Replace the default catalog

```tsx
import { clearWidgets, registerDefaultWidgets, registerWidget, matchType } from '@servicenow/react-components'

clearWidgets()
registerDefaultWidgets()   // re-add the bundled defaults
registerWidget({
    tester: (s) => (s?.type === 'string' ? 10 : false),  // outrank default rank-1
    widget: (ctx) => <ShoelaceInput ctx={ctx} />,
})
```

This is the path to swap the bundled widgets for a design system (Shoelace,
Web Awesome, your own) without forking the library.

## Slack adapter

`@servicenow/slack-components` renders a schema as a Slack Block Kit modal
instead of a live component tree. Block Kit views are stateless JSON — there
is no DOM (React) and no persistent keyboard focus loop (Ink). Every render
is a one-shot `(state) => View JSON` call, and a value change comes back
later as a separate `view_submission`/`block_actions` HTTP payload that a
Bolt.js listener decodes and turns into a new render. Because of this, the
package has no JSX/React dependency — widgets are plain `.ts` files, and
there is no `<NowSchemaForm>`.

**The `SlackWidget` contract** (`packages/slack/src/widget-types.ts`):

```ts
type SlackWidget = {
    render: (ctx: SlackWidgetContext) => KnownBlock;
    parseAction?: (ctx: SlackWidgetContext, raw: SlackActionValue) => unknown;
    validate?: (ctx: SlackWidgetContext, value: unknown) => string | undefined;
    dispatchesAction?: (ctx: SlackWidgetContext) => boolean;
};
```

`render` builds the field's block (an `input` block when editable, a
`section` block for read-only/display-mode/fallback fields). `parseAction`
turns Slack's state-value/block-action payload back into a value —
omitted for non-interactive widgets. `validate` runs during
`view_submission`, before the form is accepted. `dispatchesAction` opts a
widget into firing `block_actions` before final submission (for future
dependent-field re-render); no built-in widget uses it yet.

Same tester/rank convention as react/ink, current catalog:

| Type | Rank | Element |
|---|---|---|
| `string` | 1 | `plain_text_input` |
| `boolean` | 5 | `checkboxes` (single option) |
| `number`/`integer` | 5 | `number_input` |
| select (`oneOf`/`enum`) | 5 | `static_select` |
| `ui:widget: "textarea"` or `maxLength > 255` | 20 | `plain_text_input` (`multiline: true`) |
| fallback | — | non-interactive `section` |

Deliberately deferred (not a breaking change to add later): date, datetime,
email, url, password, radio, reference.

**`private_metadata` convention.** A Bolt app is stateless between
interaction callbacks, so `view.private_metadata` carries a `formId` — an
indirection into an in-process form registry (`registerSlackForm`/
`getSlackForm`), not the schema itself — plus the current field values.
This keeps `private_metadata` small regardless of schema size, respecting
Slack's **3000-character hard limit** (`encodePrivateMetadata` throws if
exceeded, rather than silently truncating). Every process that can receive
a Slack interaction payload must call `registerSlackForm` for the same
forms deterministically at boot, before `registerNowSchemaForm(app)` — not
per-request.

```ts
import { registerNowSchemaForm, registerSlackForm, openSchemaForm } from '@servicenow/slack-components'

registerSlackForm('incident-quick-create', {
    schema, ui, title: 'New Incident',
    onSubmit: async ({ values }) => save(values),
})
registerNowSchemaForm(app) // once, after every registerSlackForm call

app.command('/new-incident', async ({ ack, body, client }) => {
    await ack()
    await openSchemaForm(client, { triggerId: body.trigger_id, formId: 'incident-quick-create' })
})
```

## Packages

The repo is a pnpm workspace publishing three packages on lockstep versions.

| Package / entry | What it is | When to depend on it |
|---|---|---|
| `@servicenow/react-components` | Styled React adapter — `<NowSchemaForm>`, `<NowSchemaField>`, all UI primitives, widget registry. CSS injected as side effects. | All React consumers who want default styles. |
| `@servicenow/react-components/unstyled` | Same components, zero CSS. Consumers bring their own styles. | BYO design system. |
| `@servicenow/ink-components` | Terminal adapter (Ink) — same schema/UI contract, rendered to the terminal. | Terminal/CLI consumers. |
| `@servicenow/slack-components` | Slack adapter — Block Kit modals + Bolt.js listeners. See [Slack adapter](#slack-adapter) below. | Slack app consumers. |
| `@servicenow/core-components` | `WidgetRegistry`, `Tester`, `walkSchema`, `labelOf`, … | Authors of new adapters (Vue, Angular, etc.) |
| `@servicenow/now-schema-ui-glide` | `loadGlideSchema`, `loadGlideRecord`, transforms, coerce | Glide-backed apps |

`core` is a transitive dependency of `react` and `glide` — you usually don't
depend on it directly unless you're writing a new adapter.

## Styled vs. unstyled components

Every UI primitive (Button, Input, Select, Dialog, …) exists in two
variants, sharing the same React code but differing in CSS:

| Variant | Import path | CSS |
|---|---|---|
| **Styled** | `@servicenow/react-components` or `@servicenow/react-components/Button` | Each component imports its own `.css` file as a side effect. Tokens use `--ds-*` custom properties. |
| **Unstyled** | `@servicenow/react-components/unstyled` or `@servicenow/react-components/unstyled/Button` | No CSS imports. Consumers supply all styles. |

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
   import "./NewThing.css";
   export * from "./unstyled/NewThing";
   ```
4. **Add to the `components` array** in `tsup.config.ts` — this drives
   both the styled and unstyled per-component entry points.
5. **Add to both barrel files** — `src/index.ts` (styled) and
   `src/unstyled.ts`. Keep exports sorted alphabetically by source path
   (Biome enforces this).
6. **Rebuild** — `pnpm run build` in `packages/react`.

### Styling conventions

All classes use the `ds-` prefix. Override freely from consumer CSS.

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
- ❌ Don't rely on field order for selective mode in non-deterministic children — use explicit `<NowSchemaField>` siblings, not mapped lists.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Form renders unstyled | Using unstyled entry point without custom styles, or styled package not built. | Import from `@servicenow/react-components` (styled) or supply your own CSS. |
| `<NowSchemaField>` ignored | Not a direct child of `<NowSchemaForm>`. | Move it up — only top-level children are scanned. |
| Edits don't show up | Controlled but no `onChange`. | Either add `onChange`, or switch to `defaultData`. |
| Reference field shows raw sys_id | `displayValues` not provided. | Pass `displayValues` from `loadGlideRecord`. |
| Build error: `Could not load .../dist/...` | Library hasn't been built. | `pnpm build` at the workspace root. |
