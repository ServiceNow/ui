# NowFormActions

`NowFormActions` renders a [NowForm](./NowForm.md)'s action bar anywhere under the same `NowFormProvider`.

It renders a `<div class="ds-form__actions">` with one `Button` per visible action, followed by the form's `actionbar` message placement.

```ts
import {
	NowFormActions,
	NowFormProvider,
	useFormActions,
} from "@servicenow/ui-react/NowForm";
```

Import all three from `@servicenow/nui-react/NowForm`, the form's own entry. Each entry bundles its own React contexts. A bar imported from another entry gets a second context and never binds to the form.

## When to use

- To put Save, Delete and Cancel in an app header or toolbar instead of the form's footer.
- To render the same actions in two places that share one run state.

`<NowForm>` already renders `<NowFormActions>` as its footer. Render it yourself only when the bar belongs somewhere else. To change which actions exist, configure the form's `actions` prop instead. See [NowForm](./NowForm.md#the-actions-config).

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

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowFormActions.props.generated.md) -->
<!-- The below content is automatically added from ./generated/NowFormActions.props.generated.md -->
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | `string` | No | - | Extra class on the action bar container. |
| `actionOverrides` | `Record<string, FormActionOverride>` | No | - | Override a specific action's rendered label and/or variant by its `name` (`"save"`, `"delete"`, `"cancel"`, a platform UI Action's `"platform:<sys_id>"`, or a custom action's own `name`) at this render site, without touching the form's own `actions.submit`/`actions.delete`/`actions.cancel` config. For example, a header bar can say "Publish" while the footer still says "Save" for the same action. A busy action's transient label ("Saving…"/"Working…") still wins while it's running. |
<!-- MARKDOWN-AUTO-DOCS:END -->

`className` lands on the `ds-form__actions` container. The component takes no `ref` and no other props.

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowFormActions.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NowFormActions.types.generated.md -->
### `FormActionOverride`

Per-action label/variant override. See `actionOverrides`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | No | - | Label at this render site. The busy label still replaces it while the action runs. |
| `variant` | `ButtonVariant` | No | - | Button variant at this render site. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## How the bar finds its form

`NowFormActions` reads the nearest bound form's state through `useFormActions()`. It renders nothing, and doesn't throw, when that returns `null` or the form has no visible actions.

| Where the bar renders | Result |
| --- | --- |
| The form's own footer (default) | Reads the form's context directly. No provider needed. |
| Outside the form, under a `NowFormProvider` that wraps one form | Binds once the form mounts. Renders nothing on the first render. In table mode it also renders nothing while the record loads or if the load fails. |
| Outside the form, with no `NowFormProvider` | Renders nothing. |
| In `<NowForm>`'s `children` | Never rendered. `<NowForm>` reads only `<NowField>` markers from `children`. |
| Under a `NowFormProvider` that wraps two forms | Unreliable. See [Caveats](#caveats). |

A nested `NowFormProvider` shadows the outer one for its subtree. Give each form its own provider, and place each bar under the provider of the form it controls.

## Rendered buttons

The bar renders the form's visible actions in the form's order: Delete, then platform UI Actions and `actions.custom`, then Cancel, then Save. A UI Action is a ServiceNow form button defined on the instance, such as Resolve.

| | Submit action (`submit: true`, the built-in Save) | Every other action |
| --- | --- | --- |
| `type` | `"submit"`, with `form={formId}` | `"button"` |
| Default `variant` | `"primary"` | `"secondary"` |
| `title` attribute | Not rendered | `action.title` |
| Label while running | `"Saving…"` | `"Working…"`, on the running action only |
| `disabled` | While any action runs, or when `action.disabled(ctx)` returns `true` | Same |
| Click | Submits the `<form>` | Calls the form's `runAction`, which opens the confirm dialog first if `confirm` is set |

Each button carries `data-action="<name>"`. The confirm dialog is the form's own `AlertDialog`, so it also opens from a bar outside the form.

## Two bars, one run state

If you keep the footer (no `hideActions`) and add an external bar, both render. Every `NowFormActions` bound to the form reads the same `FormActionsValue`. Pressing Save in either bar disables both, and both show the same messages.

```tsx
<NowFormProvider>
	<header>
		<NowFormActions />
	</header>
	<main>
		{/* The footer bar renders too, since hideActions isn't set. */}
		<NowForm table="incident" sysId={sysId} />
	</main>
</NowFormProvider>
```

Each bar also mounts its own `actionbar` message placement. With two bars, every message routed to `actionbar` renders twice, once per bar. To show messages in one bar only, hide the footer with `actions={{ hideActions: true }}`.

## The action model

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/formActions.types.generated.md) -->
<!-- The below content is automatically added from ./generated/formActions.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `FormMode` | `'create' \| 'edit' \| 'readonly' \| 'display'` | The form's mode. `"create"`/`"edit"` render editable fields. `"readonly"` renders every field read-only (not `disabled`); select and radio fields show their label as text. `"display"` flattens every field to plain label/value text with no actions at all. |

### `FormAction`

One footer action — the shape of each entry in `actions.custom` (`NowFormActionsConfig.custom`, in `./NowForm`). - `submit: true` marks the form's primary submit action. It renders as a `type="submit"` button and runs the form's submit pipeline (`actions.submit.onSubmit` then the auto-wired default save); its `onClick` is ignored. At most one action should set this — the built-in Save already does, so a `custom` entry never needs to. - Every other action is a `type="button"` whose `onClick` the form awaits, tracking a per-action busy state and surfacing thrown errors.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - | Stable identifier, e.g. `"save"`, `"delete"`, `"cancel"`. |
| `label` | `string` | Yes | - | Button label. |
| `title` | `string` | No | - | Tooltip text (the button's `title` attribute). Not rendered on the submit action. |
| `variant` | `ButtonVariant` | No | - | Button variant. Defaults to `"secondary"`, or `"primary"` for the submit action. |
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
| `addMessages` | `(messages: FormActionMessage[]) => void` | Yes | - | Show one or more messages in the form's own message UI — the same placement/dismissal behavior as validation/save/delete messages (default placement: the action bar). Use this to report your action's own outcome (a confirmation, a warning, a custom error) instead of building separate UI for it. Cleared automatically the next time any custom action, platform action or the built-in Cancel runs (they share the `"ui-action"` tag; the built-in Delete doesn't clear them), and replaced by any submit attempt. The automatic negative banner an uncaught throw from `onClick` shows follows the same rules. If you call this to present your own error, don't also rethrow, or the automatic banner shows alongside it. |

### `FormActionMessage`

One message passed to `addMessages`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `level` | `MessageLevel` | No | `"neutral"` |  |
| `text` | `string` | Yes | - |  |
| `detail` | `string` | No | - | The server's raw diagnostic, shown per `messageOptions.action.showDetail`. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Reporting a custom action's own outcome

A custom action's `onClick` is the whole operation. No default behavior runs after it. If `onClick` throws, the form shows a `negative` message in the `action` bucket. If you catch the error and don't rethrow, no automatic message appears.

To show your own outcome in the same place, call `ctx.addMessages`:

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

`ctx.addMessages` publishes to the `action` bucket with `operation: "ui-action"`, the same tag as the automatic failure message. Its default placement is the action bar. See [FormMessages](./FormMessages.md).

| Event | Effect on `"ui-action"` messages |
| --- | --- |
| Any custom action, platform UI Action, or the built-in Cancel starts | Cleared |
| The built-in Delete starts | Kept (Delete clears its own `"delete"` messages) |
| Any submit attempt | Replaced, with the rest of the `action` bucket |
| A field edit | Kept |

If you call `ctx.addMessages` to report your own error, don't also rethrow. Both messages would show.

## Building your own bar

`useFormActions()` returns the same `FormActionsValue` the bar reads, or `null` when no form is bound:

| Field | Type | Use |
| --- | --- | --- |
| `actions` | `FormAction[]` | Visible actions, already filtered by each `hidden` predicate. |
| `runAction` | `(action) => void \| Promise<void>` | Runs a non-submit action, with confirm and busy tracking. |
| `actionCtx` | `FormActionContext` | Pass to each action's `disabled` predicate. |
| `submitting` | `boolean` | The submit is in flight. |
| `busyAction` | `string \| null` | `name` of the running non-submit action. |
| `busy` | `boolean` | Any action is in flight. |
| `submitError` | `GlideWriteError \| null` | Why the last save failed. Branch on `submitError.kind`; the text is already published as a message. |
| `formId` | `string` | The `<form id>`. Set `form={formId}` on a submit button outside the `<form>`. |

```tsx
import { Button } from "@servicenow/nui-react/Button";
import { FormMessages, useFormActions } from "@servicenow/nui-react/NowForm";

function SaveOnly() {
	const state = useFormActions();
	if (!state) return null;
	return (
		<div>
			<Button type="submit" form={state.formId} disabled={state.busy}>
				{state.submitting ? "Saving…" : "Save"}
			</Button>
			<FormMessages offers="actionbar" />
		</div>
	);
}
```

A custom bar doesn't mount the `actionbar` placement unless you render `<FormMessages offers="actionbar" />` yourself. Without it, and with the footer hidden, `action` messages fall back to the form's `bottom` placement.

## Customizing the actions

If you only need a different label or variant at one render site, use `actionOverrides`. The form's `actions` config, and every other bar, stay unchanged:

```tsx
<NowFormActions
	actionOverrides={{ save: { label: "Publish", variant: "primary" } }}
/>
```

`actionOverrides` keys by the action's `name`: `"save"`, `"delete"`, `"cancel"`, `"platform:<sys_id>"` for a platform UI Action, or a custom action's own `name`. It changes only the fields you pass. The busy label (`"Saving…"` or `"Working…"`) still replaces an overridden label while the action runs.

## Accessibility

- The bar renders no element when no form is bound or no action is visible.
- The container is a plain `<div>` with no role. If the bar sits in a header, give the surrounding landmark its own label.
- The submit button carries `form={formId}`, so it submits the form from outside the `<form>` element.
- A running action changes its label text (`"Saving…"`, `"Working…"`), not only its styling.
- With two bars on screen, each action appears twice in the tab order.

## Caveats

- **Two forms under one provider.** A `NowFormProvider` holds one slot each for action state, dirty state and the message service. Each form overwrites it whenever its state changes, for example on every keystroke. An external bar then flips to whichever form changed last, and unmounting either form empties it. Wrap each form in its own `NowFormProvider`.
- **Placement registration isn't counted.** If two bars mount and one unmounts, the `actionbar` placement unregisters. `action` messages then fall back to `bottom`, even though the other bar is still mounted. Keep one bar per form.
