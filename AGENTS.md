# Agent guide — `now-schema-ui`

Vanilla-JS custom elements for ServiceNow table UI. The current component is
`<now-schema-form>`, a schema-driven edit form. Customization happens by
editing the JSON Schema or UI Schema you pass it — no markup DSL, no
imperative config.

## The mental model

```
                  ┌─────────────────────────────┐
                  │  JSON Schema    (structure)  │
                  │  UI Schema      (hints/copy) │
                  │  data           (values)     │
                  │  displayValues  (ref labels) │
                  └────────────┬────────────────┘
                               │  set as JS properties
                               ▼
                    <now-schema-form>
                               │
                  per field: dispatch widget
                               │
                               ▼
                  <input> / <select> / <textarea>
                  with stable BEM class names
```

To customize:
- Edit the **JSON Schema** to control which fields exist, their types, what's required, etc.
- Edit the **UI Schema** to swap a widget, add a placeholder, group fields, …
- For brand-new control types, register a **widget** (see "Widget registry" below).

## Public API

### `<now-schema-form>` properties

Assigned as JS properties, not attributes (so they carry full objects).
Every assignment schedules a re-render on the next microtask.

| Property | Type | Notes |
|---|---|---|
| `schema` | `JSONSchema7` | The form's structural schema. |
| `ui` | `UISchema` | Per-field hints + optional layout. Optional. |
| `data` | `Record<string, unknown>` | Current values. Optional. |
| `displayValues` | `Record<string, string>` | Resolved labels (e.g. for reference fields). Optional. |

```ts
const form = document.createElement('now-schema-form')
form.schema = schema
form.ui = ui
form.data = data
form.displayValues = displayValues
document.body.append(form)
```

### Events

| Event | `event.detail` | When |
|---|---|---|
| `now-schema-form:change` | `{ data, field?, value? }` | Any field changes. `field` + `value` are the field that just changed; `data` is the full current data object. Bubbles + composed. |

### UI Schema shape

```ts
type UISchema = {
    /** Optional layout. If omitted, every property in the JSON Schema renders in order. */
    layout?: UISchemaElement

    /** Per-field hints, keyed by JSON Schema property name. */
    fields?: Record<string, UIOptions>
}

type UIOptions = {
    'ui:widget'?: string            // 'textarea' | 'radio' | 'password' | ...
    'ui:title'?: string             // override the label
    'ui:description'?: string       // help text under the field
    'ui:placeholder'?: string
    'ui:options'?: { rows?: number; [key: string]: unknown }
}
```

### Recipe — keep only certain fields

```ts
const KEEP = ['user_name', 'first_name', 'email']
const filtered = {
    ...schema,
    properties: Object.fromEntries(
        Object.entries(schema.properties ?? {})
            .filter(([name]) => KEEP.includes(name)),
    ),
}
form.schema = filtered
```

### Recipe — switch a widget

```ts
form.ui = {
    ...ui,
    fields: {
        ...ui.fields,
        priority: { 'ui:widget': 'radio' },
        description: { 'ui:widget': 'textarea', 'ui:options': { rows: 6 } },
    },
}
```

### Recipe — bring-your-own schema (no Glide)

```ts
form.schema = {
    type: 'object',
    properties: {
        title: { type: 'string', title: 'Title' },
        priority: { type: 'string', oneOf: [
            { const: 'low', title: 'Low' }, { const: 'high', title: 'High' },
        ] },
    },
    required: ['title'],
}
form.data = { title: 'Hello' }
```

## Glide loaders — `now-schema-ui/glide`

Optional sub-bundle that translates Glide metadata + records into shapes the
form expects. Same-origin only — uses `window.g_ck` for `X-UserToken`.

```ts
import { loadGlideSchema, loadGlideRecord, updateRecord } from 'now-schema-ui/glide'

const { schema, ui, meta } = await loadGlideSchema('incident')
const { data, displayValues } = await loadGlideRecord('incident', sysId, { meta })

// To save:
await updateRecord('incident', sysId, { short_description: 'New value' })
```

Lower-level primitives also exported: `fetchTableMeta`, `fetchRecord`,
`glideMetaToJsonSchema`, `glideMetaToUiSchema`, `recordToData`,
`recordToDisplayValues`.

### Extension keyword

Glide reference fields come back tagged with the custom JSON Schema keyword:

```json
{
  "type": "string",
  "x-snc-reference": { "table": "sys_user", "displayField": "name" }
}
```

The bundled `reference` widget picks these up by tester (rank 50) and renders
a read-only display with the resolved `displayValue`.

## Widget registry

The dispatch is tester-based: each widget registers a `Tester` that takes the
field's JSON Schema + UI options and returns a numeric rank (or `false`).
Highest rank wins.

Default widgets and ranks:

| Widget | Tester | Rank |
|---|---|---|
| string | `type === 'string'` | 1 |
| boolean | `type === 'boolean'` | 5 |
| number | `type === 'number' \|\| 'integer'` | 5 |
| select | `oneOf` / `enum` | 5 |
| date | `format === 'date'` | 10 |
| datetime | `format === 'date-time'` | 10 |
| email | `format === 'email'` | 10 |
| url | `format === 'uri' \| 'url'` | 10 |
| password | `'ui:widget' === 'password'` | 20 |
| textarea | `'ui:widget' === 'textarea'` | 20 |
| radio | `'ui:widget' === 'radio'` | 20 |
| reference | `'x-snc-reference' in schema` | 50 |
| fallback | `* | () => 0` | 0 |

### Register a custom widget

```ts
import { registerWidget, matchUiWidget, fieldWrapper } from 'now-schema-ui'

registerWidget({
    name: 'rating',
    test: matchUiWidget('rating', 20),
    widget: (ctx) => {
        const input = document.createElement('input')
        input.type = 'range'; input.min = '1'; input.max = '5'
        input.value = String(ctx.value ?? 3)
        input.addEventListener('input', () => ctx.setValue(Number(input.value)))
        return fieldWrapper(ctx, { control: input })
    },
})
```

### Replace a default widget

```ts
import { clearWidgets, registerDefaultWidgets, registerWidget, matchType } from 'now-schema-ui'

clearWidgets()
registerDefaultWidgets()    // re-register everything we ship
registerWidget({
    name: 'shoelace-string',
    test: matchType('string', 10),
    widget: (ctx) => {
        const el = document.createElement('sl-input')
        // ... wire it up
        return el
    },
})
```

This is the path to swap the bundled widgets for a design system (Shoelace /
Web Awesome / your own) without forking the library.

## Styling

Light DOM — consumer CSS cascades in freely. Class taxonomy is BEM-shaped:

| Class | What it is |
|---|---|
| `.now-schema-form` | Root container. |
| `.now-schema-form__group` | Section / fieldset. |
| `.now-schema-form__group-title` | Section legend. |
| `.now-schema-form__field` | Wrapper around one field. |
| `.now-schema-form__field--boolean` / `--radio` / `--reference` / `--fallback` | Layout modifiers. |
| `.now-schema-form__label` | Field label. |
| `.now-schema-form__required-marker` | Asterisk on required fields. |
| `.now-schema-form__input` / `__select` / `__textarea` | Native controls. |
| `.now-schema-form__radio-group` / `__radio-option` | Radio list. |
| `.now-schema-form__hint` | Description / help text. |
| `.now-schema-form__reference-value` / `__reference-target` | Reference field display. |
| `.now-schema-form__fallback` | Read-only display for unknown types. |

Every field wrapper carries `data-field="<name>"` for per-field targeting:

```css
.now-schema-form [data-field="priority"] { background: #fff7ed; }
.now-schema-form [data-field="email"] .now-schema-form__input { font-family: ui-monospace; }
```

### Host vs. inner — two selectors

Two different things are styleable, and they behave differently:

| Selector | Targets | Use for |
|---|---|---|
| `now-schema-form` (tag) | The custom element itself | Sizing, scrolling, outer layout |
| `.now-schema-form` (class) | The rendered inner `<div>` | Field layout (flex / grid / gap) |

The bundled stylesheet sets `display: block` + `box-sizing: border-box` on the host so it participates in the parent's block layout normally. Override either freely.

### Sizing & scrolling for tall forms

When the form has many fields and you want it to scroll inside a constrained container, pick one of two patterns:

**A. Scroll on the parent** (simplest)

```css
.form-host {
    height: 400px;       /* or flex: 1; min-height: 0; in a flex column */
    overflow-y: auto;
}
```

The host is `display: block` by default, so its natural height flows up and the parent's `overflow-y` takes effect.

**B. Scroll on the form itself**

```css
now-schema-form {
    height: 100%;        /* or any constraint */
    overflow-y: auto;
}
```

Combine with grid on the inner div for a two-column layout:

```css
.now-schema-form {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
}
```

## Consumer setup checklist

1. **Install:** `pnpm add now-schema-ui` (file: deps inside this repo).
2. **Import once** in your entry file:
   ```ts
   import 'now-schema-ui'
   import 'now-schema-ui/style.css'
   ```
3. **Same-origin with the Glide instance** (only if you use `/glide`).
4. **TypeScript JSX** (if mounting via React/JSX) — declare the element:
   ```ts
   declare module 'react' {
       namespace JSX {
           interface IntrinsicElements {
               'now-schema-form': React.DetailedHTMLProps<
                   React.HTMLAttributes<HTMLElement>, HTMLElement>
           }
       }
   }
   ```
   Assign `schema` / `ui` / `data` / `displayValues` via `ref + useEffect`,
   not JSX attributes, so React doesn't try to coerce them to strings.

## Anti-patterns

- ❌ Don't pass schemas as attributes. They're JS objects — use properties.
- ❌ Don't mutate the schema in place. Each assignment is a checkpoint; build a new object.
- ❌ Don't reach into the rendered DOM to override values. Set `form.data` instead — the next render will reconcile.
- ❌ Don't put data-fetching logic in a widget. Widgets are pure — fetch outside, then assign.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Element appears as literal text | Side-effect import didn't run. | `import 'now-schema-ui'` in your entry. |
| Form looks unstyled | Stylesheet not imported. | `import 'now-schema-ui/style.css'`. |
| Build error: `Could not load .../dist/index.css` | Library hasn't been built. | `pnpm build` in `now-schema-ui/`. |
| Reference field shows raw sys_id | `displayValues` not set. | Pass `displayValues` from `loadGlideRecord`. |
| Schema changes don't render | Mutated in place. | Assign a new object: `form.schema = { ...schema, ... }`. |
| Form ignores parent `overflow-y` / `height` | Targeted `.now-schema-form` instead of `now-schema-form`. The class hits the inner div; the tag hits the host. | Style the tag for sizing/scrolling — see "Sizing & scrolling". |
