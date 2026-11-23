# FormMessages

`FormMessages` renders the nearest [NowForm](./NowForm.md)'s messages for one placement, as a stack of [NotificationMessage](./NotificationMessage.md) cards. Each form holds one message service. The service sorts every form-level message into a bucket and routes the bucket to a placement.

```ts
import { FormMessages } from "@servicenow/ui-react/NowForm";
```

Import `FormMessages` from `@servicenow/nui-react/NowForm`, the form's own entry. It reads a React context that entry creates. A copy from another entry never binds.

## When to use

Most forms never render `FormMessages`. `<NowForm>` mounts `top`, `bottom` and `toast` itself, and each `<NowFormActions>` mounts `actionbar`. Configure routing with `<NowForm messageOptions>` instead.

- Render `<FormMessages offers="actionbar">` to host the action bar's messages somewhere else, such as an app header, when no `NowFormActions` is mounted for the form.
- Don't render a second `top`, `bottom` or `toast`. The form already mounts those, so the messages would render twice. See [Caveats](#caveats).
- To put messages in your own UI, set a placement to `"hidden"` and read them in `onMessage`. See [`onMessage`](#onmessage).

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/FormMessages.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/FormMessages.example.tsx -->
```tsx
import {
	FormMessages,
	NowForm,
	NowFormProvider,
} from "@servicenow/ui-react/NowForm";

export default function Example() {
	return (
		<NowFormProvider>
			{/* A custom header taking the `actionbar` placement, so a save's outcome
			    appears up here. The form's footer bar is hidden below, since it
			    offers `actionbar` too and the messages would render twice. */}
			<header style={{ display: "flex", flexDirection: "column", gap: 8 }}>
				<h2>Incident</h2>
				<FormMessages offers="actionbar" />
			</header>

			<NowForm
				table="incident"
				sysId="a1b2c3"
				actions={{ hideActions: true }}
				messageOptions={{
					// The record's own state reads better up top; a rule's aside floats.
					load: { display: "top" },
					session: { display: "toast" },
					// Names the business rule and its sys_id, so this is an admin surface.
					action: { showDetail: true },
					onMessage: (event) => {
						// The mandatory-field rollup is redundant next to the field errors.
						if (event.operation === "validate") event.preventDefault();
					},
				}}
			/>
		</NowFormProvider>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/FormMessages.props.generated.md) -->
<!-- The below content is automatically added from ./generated/FormMessages.props.generated.md -->
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `offers` | `OfferedPlacement` | Yes | - | Which placement this renderer offers. One renderer per placement per form. |
| `className` | `string` | No | - | Extra class on the stack element. |
<!-- MARKDOWN-AUTO-DOCS:END -->

`className` lands on the stack `<div class="ds-notification-stack">`. The component takes no `ref` and no other props. It renders nothing when no form is bound or no message resolved to its placement.

## Types

The options types for `<NowForm messageOptions>` are under [Type reference](#type-reference).

The component's own type is below.

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/FormMessages.types.generated.md) -->
<!-- The below content is automatically added from ./generated/FormMessages.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `OfferedPlacement` | `Exclude<MessagePlacement, 'hidden'>` | A placement a renderer can actually offer. `'hidden'` is an absence, not a place. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Buckets

Every form-level message belongs to exactly one bucket. The bucket selects the options that apply and the default placement. Per-field validation errors are not messages: they render under their field and ignore `messageOptions`.

| Bucket | `operation` | What publishes it | Level |
| --- | --- | --- | --- |
| `load` | `"load"` | Messages returned with the record (table mode): the record's last error, scope conflicts | Last error `negative`; others from the server (`error` → `negative`, `warning` → `caution`, else `neutral`) |
| `action` | `"validate"` | Submit-time rollups: "The following mandatory fields are not filled in: …" and "The following fields contain errors: …" | `negative` |
| `action` | `"save"` | A failed save; a save where the server replaced submitted values | `negative`; `caution` |
| `action` | `"delete"` | A failed built-in Delete | `negative` |
| `action` | `"ui-action"` | A custom or platform UI Action that threw; `ctx.addMessages` from an action | `negative`; caller's choice (default `neutral`) |
| `action` | `undefined` | `setFormMessages` from the submit event's `onSubmit` | Caller's choice |
| `session` | `undefined` | Business-rule messages returned with a save or delete, or with a failed UI Action, such as `gs.addInfoMessage` output | From the server |

A business rule is server-side script that runs when a record is saved or deleted. A UI Action is a form button that you define on the instance.

## Message lifetime

| Bucket | Replaced or cleared when |
| --- | --- |
| `load` | Replaced on every load and reload. |
| `action` | Replaced by every submit attempt. `"ui-action"` messages clear when any custom action, platform UI Action or Cancel starts. `"delete"` messages clear when Delete starts. `"validate"` and `undefined` messages clear on any field edit that leaves no field errors. |
| `session` | Cleared by every submit attempt, and before the built-in Delete's default delete runs. |

`onSuccess` and `onError` can call `preventDefault()` to stop the form publishing that outcome's messages. See [NowForm](./NowForm.md#onsuccess-and-onerror).

## Placements

| Placement | Mounted by | Position | Dismissable |
| --- | --- | --- | --- |
| `top` | `<NowForm>` | Inside the `<form>`, above the fields | No |
| `bottom` | `<NowForm>` | Inside the `<form>`, below the fields and above the footer bar | No |
| `actionbar` | Each `<NowFormActions>` | Inside the bar, after the buttons | No |
| `toast` | `<NowForm>` | Portaled to `<body>`, fixed at the top centre of the viewport | Yes |
| `hidden` | Nobody | Not rendered | n/a |

`actionbar` exists only while a bar renders. A `<NowFormActions>` with no visible actions renders nothing, for example under `mode="display"`. Its `actionbar` isn't mounted, and messages fall back.

Toast cards stack in one spot, newest in front. Each has a close button labeled "Dismiss message" and stays until the user closes it: `FormMessages` sets no auto-dismiss. Closing a card hides that message only. A later publish of the same text is a new message and shows again.

## Routing and fallback

The service picks one placement per message, in this order:

1. The placement set by `onMessage`'s `setDisplay()`.
2. The bucket's `display` option.
3. The head of the bucket's fallback chain.

If that placement isn't mounted, the message takes the first mounted placement in its bucket's chain:

```
action   → actionbar, bottom, top, toast
load     → top, bottom, actionbar, toast
session  → toast, top, bottom, actionbar
```

`hidden` never falls back. A form with `hideActions` and no external bar still shows what blocked a save, at the bottom of the form.

If no placement in the chain is mounted, the service keeps the message and logs one `console.warn` for it. The message renders as soon as a placement in its chain mounts. Changing a `display` option re-routes messages already published.

## Reaching a placement outside the form

An app header is a sibling of the form, so it can't read the form's context. Wrap both in a `NowFormProvider`. The form publishes its message service to the nearest provider, and a `FormMessages` under that provider binds to it:

```tsx
<NowFormProvider>
	<header>
		<FormMessages offers="actionbar" />
	</header>
	<NowForm table="incident" sysId={sysId} actions={{ hideActions: true }} />
</NowFormProvider>
```

`hideActions` removes the footer bar, which would otherwise mount a second `actionbar`. To move another bucket into the header, point it at the same placement, for example `messageOptions={{ load: { display: "actionbar" } }}`. Give each form its own `NowFormProvider`; see [NowFormActions](./NowFormActions.md#caveats).

## Markup stripping

`stripMarkup` reduces a message's text, and its `detail`, to plain text content before the service stores it.

| Bucket | Default `stripMarkup` |
| --- | --- |
| `load` | `true` |
| `session` | `true` |
| `action` | `false` |

For `load`, the form also strips on the read path, before publishing. So `load: { stripMarkup: false }` keeps the anchor markup that a scope conflict carries. `<NowForm allowDangerousMarkup>` sets `stripMarkup: false` for every bucket that doesn't set it explicitly.

The form always renders text as escaped React children, never as HTML. Unstripped markup shows as literal characters. The form drops a message whose text is empty or whitespace after any stripping, before `onMessage` sees it. `stripMarkup` applies at publish time, so changing it doesn't touch messages already stored.

## `showDetail`

An `action` message can carry a `detail`: the server's raw diagnostic for a blocked save, delete or UI Action. It names the business rule and its `sys_id` (the record's unique ID), so it's for developer and admin surfaces.

`messageOptions.action.showDetail` (default `false`) controls whether the card renders `detail` below the text. It applies only to the `action` bucket. Toggling it re-renders messages already published. `onMessage` always receives `detail`, whatever `showDetail` says.

## `onMessage`

Bucket options set placement and text treatment. `messageOptions.onMessage` decides whether one message exists at all, and can move it:

```tsx
messageOptions={{
	onMessage: (event) => {
		if (event.operation === "validate") event.preventDefault();
		if (event.operation === "save") event.setDisplay("toast");
		if (event.bucket === "session") event.setDisplay("hidden");
	},
}}
```

| Call | Effect |
| --- | --- |
| `preventDefault()` | Drops the message. It is never stored, no renderer sees it, and it uses no `id`. |
| `setDisplay(placement)` | Overrides the bucket's placement for this message only. Fallback still applies, except from `"hidden"`. |
| Neither | The message routes by its bucket's options. |

`onMessage` fires once per published message, not per render. It receives the text as it will render, with `stripMarkup` already applied. Branch on `bucket`, then `operation`: `operation` is `undefined` for `session` messages and for `setFormMessages` output. The form reads the newest `onMessage` on each publish, so an inline function is fine.

`onMessage` runs inside a React state updater. Under `<StrictMode>` in development it can fire twice for one message. Keep it free of side effects, or make them idempotent.

No option hides the validation rollup. Suppress it with `preventDefault()` on `operation === "validate"`.

## Message levels

| `level` | Card role |
| --- | --- |
| `negative` | `role="alert"` |
| `caution` | `role="status"` |
| `neutral` (default) | `role="status"` |

There is no `positive` level.

## Type reference

The buckets, placements and options, as configured through `<NowForm messageOptions>`:

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/useFormMessages.types.generated.md) -->
<!-- The below content is automatically added from ./generated/useFormMessages.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `MessageBucket` | `'load' \| 'action' \| 'session'` | Which kind of message it is. Selects the options and the default placement. |
| `MessagePlacement` | `'top' \| 'bottom' \| 'actionbar' \| 'toast' \| 'hidden'` | Where a message renders. `'hidden'` means no renderer receives it. |
| `MessageLevel` | `'neutral' \| 'caution' \| 'negative'` | Severity. `negative` renders `role="alert"`; `caution` and `neutral` render `role="status"`. |
| `MessageOperation` | `'load' \| 'validate' \| 'save' \| 'delete' \| 'ui-action'` | What produced a message. Not used to pick a placement: it's the handle `onMessage` matches on. Absent on `session` messages and on `onSubmit`'s `setFormMessages` output. |

### `MessageInput`

A message as published, before the service stamps it.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `operation` | `MessageOperation` | No | - |  |
| `level` | `MessageLevel` | No | `"neutral"` |  |
| `text` | `string` | Yes | - |  |
| `detail` | `string` | No | - | The server's raw diagnostic, shown per `action.showDetail`. |

### `PublishedMessage`

A message as stored and returned: render-ready.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `id` | `number` | Yes | - | Stamped on every publish, never reused — this is what makes dismissal work. |
| `bucket` | `MessageBucket` | Yes | - |  |
| `operation` | `MessageOperation` | No | - |  |
| `level` | `MessageLevel` | Yes | - |  |
| `text` | `string` | Yes | - |  |
| `detail` | `string` | No | - |  |
| `displayOverride` | `MessagePlacement` | No | - | Set by `onMessage`; wins over the bucket's `display` option. |

### `FormMessageEvent`

Passed to `onMessage` once per published message.

Also accepts every field of `PublishedMessage`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `preventDefault` | `() => void` | Yes | - | Drop the message. It is never stored and no renderer sees it. |
| `setDisplay` | `(placement: MessagePlacement) => void` | Yes | - | Send it somewhere other than its bucket's placement. |

### `BucketOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `display` | `MessagePlacement` | No | - | Where this bucket's messages go. Defaults to the head of its fallback chain. |
| `stripMarkup` | `boolean` | No | - | Reduce message text (and `detail`) to its text content before storing it. Defaults to `true` for `load` and `session`, `false` for `action`. |

### `FormMessageOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `load` | `BucketOptions` | No | - |  |
| `action` | `BucketOptions & { showDetail?: boolean }` | No | - |  |
| `session` | `BucketOptions` | No | - |  |
| `onMessage` | `(event: FormMessageEvent) => void` | No | - | Fired as each message is published — not per render. It runs inside a state updater, so StrictMode in development can call it twice; keep it free of side effects. Veto with `preventDefault()`, retarget with `setDisplay()`. |

### `MessagesState`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `messages` | `readonly PublishedMessage[]` | Yes | - |  |
| `nextId` | `number` | Yes | - |  |

### `FormMessagesService`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `set` | `(bucket: MessageBucket, messages: readonly MessageInput[]) => void` | Yes | - | Start a new batch for this bucket: drop what it held, store these. |
| `add` | `(bucket: MessageBucket, messages: readonly MessageInput[]) => void` | Yes | - | Add to the bucket's current batch. |
| `remove` | `(bucket: MessageBucket, match: (message: PublishedMessage) => boolean) => void` | Yes | - | Drop the messages in a bucket that `match` accepts. For when something invalidates part of what a bucket holds but not all of it; `set(bucket, [])` drops the lot. |
| `dismiss` | `(id: number) => void` | Yes | - | Hide one message. Only the toast renderer offers this to the user. |
| `messagesFor` | `(placement: MessagePlacement) => readonly PublishedMessage[]` | Yes | - | What a renderer offering `placement` should show. Stable, ordered oldest-first. |
| `register` | `(placement: MessagePlacement) => () => void` | Yes | - | Announce that a renderer for `placement` is mounted; returns its cleanup. Call from an effect — resolution falls back to another placement while a placement is unregistered. |
<!-- MARKDOWN-AUTO-DOCS:END -->

The entry exports `BucketOptions`, `FormMessageEvent`, `FormMessageOptions`, `MessageBucket`, `MessageLevel`, `MessageOperation` and `MessagePlacement`. `MessageInput`, `PublishedMessage`, `MessagesState` and `FormMessagesService` are internal. `FormMessageEvent` carries every `PublishedMessage` field. `messageOptions.action` also accepts `showDetail?: boolean` (default `false`).

## Accessibility

- Each message renders as its own card with the level's live-region role. A new submit publishes a new batch of cards; it doesn't update an existing card's text.
- Inline placements (`top`, `bottom`, `actionbar`) have no close button. They clear on the events in [Message lifetime](#message-lifetime).
- The toast close button is a `<button aria-label="Dismiss message">`.

## Caveats

- **A placement offered twice renders twice.** Two mounted renderers for one placement both show every message routed there. The form's own `top`, `bottom` and `toast`, and each `NowFormActions` bar, count. Offer only `actionbar` from outside, and only with `hideActions` and no other bar.
- **Registration isn't counted.** If two renderers offer one placement and one unmounts, the placement unregisters. Its messages fall back even though the other renderer is still mounted. Mount one renderer per placement per form.
