# Agent guide — `now-schema-ui`

Vanilla-JS custom elements for ServiceNow table UI. The current component is
`<now-schema-form>`, an edit form for any Glide table, driven by:

- `GET /api/now/ui/meta/{table}`
- `GET /api/now/ui/glideRecord/{table}/{sysId}?sysparm_display_value=all`

Consumers see only HTML custom elements. JSONForms + React run inside the
element; they don't leak.

## Usage

Always declare the fields you want via `<now-schema-field>` children. Use
`<now-schema-section>` to group them.

```html
<script type="module">
  import 'now-schema-ui'
</script>

<now-schema-form table="incident" sys-id="46e8...">
  <now-schema-section title="Identification">
    <now-schema-field name="number" read-only></now-schema-field>
    <now-schema-field name="short_description"></now-schema-field>
    <now-schema-field name="description" widget="multiline" rows="6"></now-schema-field>
  </now-schema-section>

  <now-schema-section title="Status">
    <now-schema-field name="state"></now-schema-field>
    <now-schema-field name="priority" widget="radio"></now-schema-field>
  </now-schema-section>
</now-schema-form>
```

Same thing from React/TSX:

```tsx
import 'now-schema-ui'

<now-schema-form table="incident" sys-id={sysId}>
  <now-schema-field name="short_description" />
  <now-schema-field name="state" />
  <now-schema-field name="priority" widget="radio" />
</now-schema-form>
```

The DSL is reactive — edits to the markup at runtime re-render the form.

## Attribute reference

### `<now-schema-form>`

| Attribute | Required | Effect |
|---|---|---|
| `table` | yes | Table name, e.g. `"incident"`. |
| `sys-id` | no | Record sys_id to load. Omit → empty schema preview (a full create-new flow is planned, not yet implemented). |
| `view` | no | Glide view name (`sysparm_view`). |
| `selective` | no | Boolean. Switches the form to **allow-list mode** — only the named `<now-schema-field>` children render. The presence of any `<now-schema-section>` child implies this mode (sections only make sense in allow-list). See "Two modes" below. |

### Two modes: default vs selective

```html
<!-- Default — every column renders. Children customize / hide a subset. -->
<now-schema-form table="incident" sys-id="...">
  <now-schema-field name="priority" widget="radio" />
  <now-schema-field name="close_code" hidden />
  <now-schema-field name="state" label="Workflow state" />
</now-schema-form>

<!-- Selective — only the named fields show. -->
<now-schema-form table="incident" sys-id="..." selective>
  <now-schema-field name="number" />
  <now-schema-field name="state" />
  <now-schema-field name="priority" widget="radio" />
</now-schema-form>
```

Use the default when you want "show everything, just tweak a few." Add
`selective` when you want a small, curated form. `<now-schema-section>` works
in selective mode and turns it on implicitly when present.

### `<now-schema-field>`

| Attribute | Effect |
|---|---|
| `name` | **Required.** Column name. |
| `widget` | `radio` (for choice fields) · `multiline` / `textarea` (force textarea). Unknown values warn + fall back to the default cell. |
| `label` | Override the dictionary label. |
| `read-only` | Force read-only. |
| `hidden` | Skip this field. (In default mode, removes it from the all-columns set; in selective mode, drops it from the named list.) |
| `rows` | Hint for textarea (number). |
| `hint` | Small descriptive text shown alongside the label. Overrides `sys_dictionary.hint`. |
| `placeholder` | Placeholder text for empty inputs. |
| `addon-before` | Static content rendered immediately before the field block (e.g. `"$"`). Stylable via `.now-schema-form__addon-before`. |
| `addon-after` | Static content rendered immediately after the field block (e.g. `"%"`). Stylable via `.now-schema-form__addon-after`. |

### `<now-schema-section>`

| Attribute | Effect |
|---|---|
| `title` | Group label rendered above the fields. |

## Events

| Event | `event.detail` | When |
|---|---|---|
| `now-schema-form:change` | current data object | Every JSONForms data change. |
| `now-schema-form:saved` | server response body | After a successful save. |

Both bubble and cross shadow boundaries.

## Styling

The form output uses a stable BEM-style class taxonomy. Scope your CSS by
`.now-schema-form` so it doesn't leak into the rest of the page.

### Form structure (BEM)

| Class | What it is |
|---|---|
| `.now-schema-form` | The form's root container. |
| `.now-schema-form--loading` / `--error` / `--empty` | Modifier states on the whole form. |
| `.now-schema-form__header` | The header row (table name + sys_id badge). |
| `.now-schema-form__title` | The table-name `<h2>`. |
| `.now-schema-form__sys-id` | The `<code>` badge showing the sys_id. |
| `.now-schema-form__field` | Wrapper around each rendered field. |
| `.now-schema-form__field--reference` | Modifier on reference-field wrappers. |
| `.now-schema-form__label` | A field label. |
| `.now-schema-form__reference-value` | The display value of a reference field. |
| `.now-schema-form__reference-target` | The small "ref: table.field" hint. |
| `.now-schema-form__actions` | The action-button row. |
| `.now-schema-form__save` | The Save button. |
| `.now-schema-form__error` | An inline error message. |

### Per-field targeting

Every rendered field's wrapper carries a `data-field` attribute with the
column name. Use it to target one specific field by name:

```css
.now-schema-form [data-field="state"] { background: #fff7ed; }
.now-schema-form [data-field="priority"] label { font-weight: 600; }
.now-schema-form [data-field="short_description"] input { font-size: 16px; }
```

### Inputs (from `@jsonforms/vanilla-renderers`)

The standard HTML elements rendered inside `.now-schema-form` can be targeted
with descendant selectors:

```css
.now-schema-form input { /* all text inputs */ }
.now-schema-form select { /* all selects */ }
.now-schema-form textarea { /* all textareas */ }
```

### What doesn't work — common footgun

`<now-schema-form>`'s DSL children (`<now-schema-field>` and
`<now-schema-section>`) are **inert markers**. They tell the parent which
fields to render but contain no content themselves, and the library applies
`display: none` to them. Styling them has no visible effect:

```css
/* ❌ These do nothing. */
now-schema-field { padding: 10px; }
now-schema-field[name="state"] { background: yellow; }
now-schema-section { border: 1px solid black; }
```

Target the BEM classes or the `data-field` attribute on the rendered output
instead (shown above).

## Console warnings

All prefixed `[now-schema-ui]`.

| Warning | Meaning | Fix |
|---|---|---|
| `<now-schema-field> requires a "name" attribute` | Missing `name`. | Add `name="..."`. |
| `<now-schema-field name="x"> — no such column on this table.` | Field not in the table's metadata. | Check spelling against `/api/now/ui/meta/{table}`. |
| `<now-schema-field name="x"> uses unknown widget "y".` | `widget` is not `radio` / `multiline` / `textarea`. | Use a known widget or drop the attribute. |

## Anti-patterns

- ❌ Don't pass JSON config as a string attribute. Use children.
- ❌ Don't try to register field overrides imperatively (`form.configure({...})`). The DSL is the source of truth.
- ❌ Don't reach into the rendered DOM to mutate field nodes. They're managed by JSONForms; mutations get overwritten on re-render. Use a custom renderer instead (see "Escape hatch" below).

## Consumer setup checklist

A fresh project consuming `now-schema-ui` needs:

1. **React 19** + **react-dom 19** as direct dependencies of the consumer
   (they're declared as peer deps on this library).
2. **`now-schema-ui` in dependencies.** That's the only package — JSONForms
   is bundled into our `dist/`, you don't install it separately.
3. **Import the stylesheet once** in your entry file:

   ```ts
   import 'now-schema-ui/style.css'
   ```

4. **JSX type declaration** in a `global.d.ts`:

   ```ts
   import type {} from 'react'
   declare module 'react' {
     namespace JSX {
       interface IntrinsicElements {
         'now-schema-form': React.DetailedHTMLProps<
           React.HTMLAttributes<HTMLElement> & {
             table?: string; 'sys-id'?: string; view?: string
             selective?: boolean | ''
           }, HTMLElement>
         'now-schema-field': React.DetailedHTMLProps<
           React.HTMLAttributes<HTMLElement> & {
             name?: string; widget?: string; label?: string
             'read-only'?: boolean | ''; rows?: number | string
             hint?: string; placeholder?: string
             'addon-before'?: string; 'addon-after'?: string
           }, HTMLElement>
         'now-schema-section': React.DetailedHTMLProps<
           React.HTMLAttributes<HTMLElement>, HTMLElement>
       }
     }
   }
   ```

5. **Same-origin with the Glide instance.** The library uses `window.g_ck` for
   `X-UserToken` and relative URLs.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Form renders but is unstyled / "raw HTML" look | Stylesheet not imported. | `import 'now-schema-ui/style.css'` in your entry file. |
| TS: `Property 'now-schema-form' does not exist on type 'JSX.IntrinsicElements'` | JSX type declaration missing. | Add the snippet from setup step 4. |
| `<now-schema-form>` shows as literal text in the DOM | Side-effect import didn't run. | `import 'now-schema-ui'` once in your entry file. |
| Build: `Cannot find module 'now-schema-ui'` after pulling library changes | The `dist/` is stale. | In the library: `npm run build` (or `npm run dev` for watch mode). |
| `[now-schema-ui] no such column on this table` | Field name doesn't match metadata. | Check against `/api/now/ui/meta/{table}`. |

## Escape hatch

If the DSL can't express what you need (custom field type, non-standard layout,
custom validation), drop down to the building blocks and compose a React form
yourself. Everything you need is re-exported from `now-schema-ui` — no need to
install `@jsonforms/*` separately.

```tsx
import { useNowSchemaForm, renderers, cells, JsonForms } from 'now-schema-ui'

function MyForm({ sysId }) {
  const { schema, uischema, data, setData } = useNowSchemaForm({ table: 'incident', sysId })
  if (!schema) return null
  // ...tweak schema / uischema, add a custom renderer, etc.
  return <JsonForms schema={schema} uischema={uischema} data={data}
    renderers={renderers} cells={cells} onChange={({ data }) => setData(data)} />
}
```

For a custom field-type renderer (e.g. a traffic-light widget):

```tsx
import {
  rankWith, and, isControl, schemaMatches,
  withJsonFormsControlProps,
} from 'now-schema-ui'

const TrafficLight = ({ data, handleChange, path }) => (/* ... */)
export const trafficLightTester = rankWith(20,
  and(isControl, schemaMatches((s) => s?.title === 'State')))
export default withJsonFormsControlProps(TrafficLight)
```

Then prepend it to `renderers` before passing to `<JsonForms>`.
