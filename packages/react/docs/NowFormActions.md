# NowFormActions

A form's action bar, rendered wherever you want it.

```ts
import {
	NowFormActions,
	NowFormProvider,
	useFormActions,
} from "@servicenow/ui-react/NowForm";
```

Note the import path: these live on the form's own entry so the bar and the form share one React context. Importing them from a different subpath would give you two contexts and a bar that never binds.

## When to use

- To put Save / Delete / Cancel in an app header or toolbar instead of the form's footer.
- To render the same actions in two places at once, sharing one run state.

[NowForm](./NowForm.md) renders this internally as its footer, so you only reach for it directly when the bar belongs somewhere else.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/NowFormActions.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/NowFormActions.example.tsx -->
```tsx
import {
	NowForm,
	NowFormActions,
	NowFormProvider,
} from "@servicenow/ui-react/NowForm";

export default function Example() {
	return (
		// The provider scopes the region. The form publishes its live actions into
		// it; the bar in the header renders them and shares their run state, so
		// pressing Save up there disables the rest and shows the same errors.
		<NowFormProvider>
			<header
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					padding: 12,
				}}
			>
				<h2 style={{ margin: 0 }}>INC0010023</h2>
				<NowFormActions />
			</header>

			{/* `hideActions` drops the footer bar; the actions still publish. */}
			<NowForm
				table="incident"
				sysId="a9e9c33d"
				actions={{ hideActions: true }}
			/>
		</NowFormProvider>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Two bars, one run state

The example above hides the footer (`actions={{ hideActions: true }}`), so only the header bar renders. Drop that, and both bars render at once, reading the identical live state — press Save in either one and the other disables too, and a failure shows in both:

```tsx
<NowFormProvider>
	<header><NowFormActions /></header>
	<main>
		<NowForm table="incident" sysId={sysId} />
		{/* footer bar renders here, since hideActions isn't set */}
	</main>
</NowFormProvider>
```

There's exactly one `<form>` and one action-run state; the two bars are just two renderers reading it. Nothing keys the pair beyond render position — the first `<NowFormActions>` under the provider that finds a bound form, and the form's own footer, both read the same `FormActionsValue`.

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowFormActions.props.generated.md) -->
<!-- The below content is automatically added from ./generated/NowFormActions.props.generated.md -->
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | `string` | No | - | Extra class on the action bar container. |
| `actionOverrides` | `Record<string, FormActionOverride>` | No | - | Override a specific action's rendered label and/or variant by its `name` (`"save"`, `"delete"`, `"cancel"`, a platform action's `"platform:<id>"`, or a custom action's own `name`) at this render site, without touching the form's own `actions.submit`/`actions.delete`/`actions.cancel` config — e.g. so a header bar can say "Publish" while the footer still says "Save" for the same action. A busy action's transient label ("Saving…"/"Working…") still wins while it's running. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowFormActions.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NowFormActions.types.generated.md -->
### `FormActionOverride`

Per-action label/variant override — see `actionOverrides`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | No | - |  |
| `variant` | `ButtonVariant` | No | - |  |
<!-- MARKDOWN-AUTO-DOCS:END -->

## The action model

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/formActions.types.generated.md) -->
<!-- The below content is automatically added from ./generated/formActions.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `FormMode` | `'create' \| 'edit' \| 'readonly' \| 'display'` | The form's mode — folds the old separate `readOnly`/`displayMode` props into one: `"create"`/`"edit"` render normally, `"readonly"` disables the normal input chrome, and `"display"` flattens every field to plain label/value text with no footer actions at all. |

### `FormAction`

One footer action — the shape of each entry in `actions.custom` (`NowFormActionsConfig.custom`, in `./NowForm`). - `submit: true` marks the form's primary submit action. It renders as a `type="submit"` button and runs the form's submit pipeline (`actions.submit.onSubmit` then the auto-wired default save); its `onClick` is ignored. At most one action should set this — the built-in Save already does, so a `custom` entry never needs to. - Every other action is a `type="button"` whose `onClick` the form awaits, tracking a per-action busy state and surfacing thrown errors.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - | Stable identifier, e.g. `"save"`, `"delete"`, `"cancel"`. |
| `label` | `string` | Yes | - | Button label. |
| `title` | `string` | No | - | Tooltip text (the button's `title` attribute). |
| `variant` | `ButtonVariant` | No | - | Button variant. Defaults to `"secondary"` (or none for the submit action). |
| `submit` | `boolean` | No | - | Marks this as the form's submit action (see type docs). |
| `confirm` | `string \| FormActionConfirm` | No | - | Require confirmation before the handler runs. The form shows an `<AlertDialog>` (not `window.confirm`); the handler runs only if the user confirms. A plain string is used as the dialog body; pass a `FormActionConfirm` for a title + custom button labels. Used for destructive actions like Delete. |
| `hidden` | `(ctx: FormActionContext) => boolean` | No | - | Hide the action for the current form context. |
| `disabled` | `(ctx: FormActionContext) => boolean` | No | - | Disable the action for the current form context. |
| `onClick` | `(ctx: FormActionContext) => void \| Promise<void>` | No | - | Handler, awaited by the form. Ignored for the submit action. |

### `FormActionConfirm`

Rich confirmation for an action (see `confirm`). Rendered in the form's `<AlertDialog>`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | No | - | Dialog heading, naming the action as a statement. Defaults to the action's `label`, else `"Confirm"`. |
| `description` | `string` | No | - | Body text explaining the consequence. |
| `confirmLabel` | `string` | No | - | Confirm button label. Defaults to the action's `label`, else `"Confirm"`. |
| `cancelLabel` | `string` | No | - | Cancel button label. Defaults to `"Cancel"`. |
| `confirmVariant` | `ButtonVariant` | No | - | Confirm button variant. Defaults to `"primary"`: the confirm is the dialog's forward action. |

### `FormActionContext`

Live form state handed to every action predicate and handler — what a `custom` action's `onClick`/`hidden`/`disabled` receive.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `Record<string, unknown>` | Yes | - | Current form values. |
| `mode` | `FormMode` | Yes | - | See `FormMode`. |
| `table` | `string` | No | - | Glide table, in table mode only. |
| `sysId` | `string` | No | - | Record sys_id, in table mode only. |
| `reload` | `() => Promise<void>` | Yes | - | Re-fetch the record (table mode). No-op in schema mode. |
| `addMessages` | `(messages: FormActionMessage[]) => void` | Yes | - | Show one or more messages in the form's own message UI — the same placement/dismissal behavior as validation/save/delete messages (default placement: the action bar). Use this to report your action's own outcome (a confirmation, a warning, a custom error) instead of building separate UI for it. Cleared automatically the next time any custom or platform action runs (they share one tag), and replaced by any submit attempt — same as the automatic negative banner an uncaught throw from `onClick` shows — so if you call this to present your own error, don't also rethrow, or the automatic banner will show alongside it. |

### `FormActionMessage`

One message passed to `addMessages`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `level` | `MessageLevel` | No | `"neutral"` |  |
| `text` | `string` | Yes | - |  |
| `detail` | `string` | No | - | The server's raw diagnostic, shown per `messageOptions.action.showDetail`. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Reporting a custom action's own outcome

A custom action's `onClick` has no framework-owned "default" behavior running after it the way `onSubmit`/`onDelete` do — it's the whole operation, so error handling is already yours: throwing shows the form's automatic negative banner, and catching the error yourself (without rethrowing) suppresses it.

What it doesn't have on its own is a way to show a *success* message in the same place — `ctx.addMessages` is that:

```tsx
actions={{
	custom: [
		{
			name: "assign",
			label: "Assign to me",
			onClick: async (ctx) => {
				await assignToMe(ctx.sysId);
				ctx.addMessages([{ level: "neutral", text: "Assigned to you." }]);
			},
		},
	],
}}
```

It renders through the same message service as everything else (default placement: the action bar), and is cleared automatically the next time *any* custom or platform action runs (they share one `"ui-action"` tag), and replaced by any submit attempt — same lifecycle as the automatic failure banner. If you call it to present your *own* error text, don't also rethrow — otherwise both show.

## Why the provider exists

A header is a sibling or an ancestor of the form, so it can't read the form's descendant context. And HTML's `form=` attribute only helps submit buttons — Delete and the platform actions need JS handlers.

`NowFormProvider` solves both. Wrap the region; the form registers its live action state into the nearest provider, and any `NowFormActions` under that provider renders the nearest form's actions. Every instance shares one run state, so pressing a button in one bar disables the others and shows the same errors.

The form's built-in footer is the only bar that needs no provider. `<NowForm>` renders only `<NowField>` markers from its `children`, so a `<NowFormActions>` placed there never shows — any extra bar goes outside the form, under a `NowFormProvider`.

## Building your own bar

`useFormActions()` returns the same state the bar reads, or `null` when no form is bound yet:

```tsx
function SaveOnly() {
	const state = useFormActions();
	if (!state) return null;
	return (
		<Button type="submit" form={state.formId} disabled={state.busy}>
			{state.submitting ? "Saving…" : "Save"}
		</Button>
	);
}
```

`formId` is what associates a submit button rendered outside the `<form>` element. `busy` covers any action in flight; `busyAction` names the non-submit one that's
running.

## Customising the actions

The buttons come from the form, not from this component — so change them on the form via its `actions` prop (`submit`/`delete`/`cancel`/`custom`, see [NowForm](./NowForm.md#actions-all-in-one-place)), not here.

For just a label or variant tweak on a specific render site — "Save" → "Publish" in a header bar while the footer still says "Save", or a different button color — `actionOverrides` on `<NowFormActions>` itself is lighter-weight than changing the form's own config:

```tsx
<NowFormActions
	actionOverrides={{ save: { label: "Publish", variant: "primary" } }}
/>
```

It keys by the action's `name` (`"save"`, `"delete"`, `"cancel"`, a platform action's `"platform:<id>"`, or a custom action's own `name`) and only touches what you pass — every other action, and everything else about the one you override, renders unchanged. A busy label ("Saving…"/"Working…") still wins while the action is running.

## Accessibility

- Renders nothing when no form is bound or the form has no visible actions, so an empty toolbar never appears.
- The submit button carries `form={formId}`, which is what keeps it working from
  outside the `<form>`.
- In-flight labels change ("Saving…", "Working…") rather than only the styling, so the state change is announced.
- With two bars on screen, the same action appears twice in the tab order. Prefer one bar per form unless a second placement is genuinely worth it.
