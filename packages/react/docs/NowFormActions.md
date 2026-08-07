# NowFormActions

A form's action bar, rendered wherever you want it.

```ts
import {
	NowFormActions,
	NowFormActionsProvider,
	useFormActions,
} from "@servicenow/react-components/NowSchemaForm";
```

Note the import path: these live on the form's own entry so the bar and the form
share one React context. Importing them from a different subpath would give you two
contexts and a bar that never binds.

## When to use

- To put Save / Delete / Cancel in an app header or toolbar instead of the form's
  footer.
- To render the same actions in two places at once, sharing one run state.

[NowSchemaForm](./NowSchemaForm.md) renders this internally as its footer, so you
only reach for it directly when the bar belongs somewhere else.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/NowFormActions.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/NowFormActions.example.tsx -->
```tsx
import {
	NowFormActions,
	NowFormActionsProvider,
	NowSchemaForm,
} from "@servicenow/react-components/NowSchemaForm";

export default function Example() {
	return (
		// The provider scopes the region. The form publishes its live actions into
		// it; the bar in the header renders them and shares their run state, so
		// pressing Save up there disables the rest and shows the same errors.
		<NowFormActionsProvider>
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
			<NowSchemaForm table="incident" sysId="a9e9c33d" hideActions />
		</NowFormActionsProvider>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowFormActions.props.generated.md) -->
<!-- The below content is automatically added from ./generated/NowFormActions.props.generated.md -->
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | `string` | No | - | Extra class on the action bar container. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowFormActions.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NowFormActions.types.generated.md -->
_`NowFormActions` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## The action model

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/formActions.types.generated.md) -->
<!-- The below content is automatically added from ./generated/formActions.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `FormMode` | `'create' \| 'edit'` | Whether the form is creating a new record or editing an existing one. |

### `FormActionContext`

Live form state handed to every action predicate and handler.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `Record<string, unknown>` | Yes | - | Current form values. |
| `mode` | `FormMode` | Yes | - | `"create"` for a new record, `"edit"` for an existing one. |
| `table` | `string` | No | - | Glide table, in table mode only. |
| `sysId` | `string` | No | - | Record sys_id, in table mode only. |
| `reload` | `() => Promise<void>` | Yes | - | Re-fetch the record (table mode). No-op in schema mode. |

### `FormActionConfirm`

Rich confirmation for an action (see `confirm`). Rendered in the form's `<AlertDialog>`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | No | - | Dialog heading. Defaults to `"Are you sure?"`. |
| `description` | `string` | No | - | Body text explaining the consequence. |
| `confirmLabel` | `string` | No | - | Confirm button label. Defaults to the action's `label`, else `"Confirm"`. |
| `cancelLabel` | `string` | No | - | Cancel button label. Defaults to `"Cancel"`. |
| `confirmVariant` | `ButtonVariant` | No | - | Confirm button variant. Defaults to the action's `variant`. |

### `FormAction`

One footer action. - `submit: true` marks the form's primary submit action. It renders as a `type="submit"` button and runs the form's submit pipeline (`onSubmit` then the auto-wired default save); its `onClick` is ignored. At most one action should set this. - Every other action is a `type="button"` whose `onClick` the form awaits, tracking a per-action busy state and surfacing thrown errors.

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

### `DefaultActionOptions`

Inputs for `buildDefaultActions`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `hasSubmit` | `boolean` | Yes | - | Whether a save is wired (consumer `onSubmit` or auto-wired default save). |
| `onDelete` | `(ctx: FormActionContext) => void \| Promise<void>` | No | - | Resolved delete handler, when a delete is wired. |
| `onCancel` | `() => void` | No | - | Cancel handler, when one is provided. |
| `extraActions` | `FormAction[]` | No | - | Extra actions (e.g. server-fetched platform UI Actions like Resolve) to weave in between Save and Delete. |
| `submitLabel` | `string` | Yes | - |  |
| `deleteLabel` | `string` | Yes | - |  |
| `cancelLabel` | `string` | Yes | - |  |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Why the provider exists

A header is a sibling or an ancestor of the form, so it can't read the form's
descendant context. And HTML's `form=` attribute only helps submit buttons — Delete
and the platform actions need JS handlers.

`NowFormActionsProvider` solves both. Wrap the region; the form registers its live
action state into the nearest provider, and any `NowFormActions` under that provider
renders the nearest form's actions. Every instance shares one run state, so pressing
a button in one bar disables the others and shows the same errors.

An in-form bar needs no provider at all — the form provides the context to its own
descendants.

## Building your own bar

`useFormActions()` returns the same state the bar reads, or `null` when no form is
bound yet:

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

`formId` is what associates a submit button rendered outside the `<form>` element.
`busy` covers any action in flight; `busyAction` names the non-submit one that's
running.

## Customising the actions

The buttons come from the form, not from this component — so change them on the
form. `actions` replaces the default set entirely, and `buildDefaultActions` is
available if you'd rather extend it than start over. See
[NowSchemaForm](./NowSchemaForm.md).

## Accessibility

- Renders nothing when no form is bound or the form has no visible actions, so an
  empty toolbar never appears.
- The submit button carries `form={formId}`, which is what keeps it working from
  outside the `<form>`.
- In-flight labels change ("Saving…", "Working…") rather than only the styling, so
  the state change is announced.
- With two bars on screen, the same action appears twice in the tab order. Prefer
  one bar per form unless a second placement is genuinely worth it.
