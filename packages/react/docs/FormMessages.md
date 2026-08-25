# FormMessages

Where a form's messages go. `<NowForm>` holds one message service, sorts
everything it has to say into three buckets, and renders each bucket in the slot
you choose.

```ts
import { FormMessages } from "@servicenow/react-components/NowForm";
```

`<FormMessages>` itself is only needed when you want to host a slot somewhere
the form isn't — a custom header, a side panel. The form already mounts `top`,
`bottom` and `toast` internally, and `<NowFormActions>` mounts `actionbar`, so
most forms configure placement through
[`messageOptions`](./NowForm.md) and never render this directly.

## Buckets

Every form-level message belongs to exactly one bucket, which decides its
default slot and which options apply.

| Bucket | What it holds | Default slot |
| --- | --- | --- |
| `load` | What came back with the record — a scope conflict, the record's last error | `top` |
| `action` | What happened when the user acted — a blocked save, the mandatory-field rollup, a UI Action failing, "the server replaced what you entered" | `actionbar` |
| `session` | What the business rules said for themselves, via `gs.addInfoMessage` | `toast` |

Per-field validation errors are not messages — they render at their field and
are unaffected by any of this.

`stripMarkup` is on for `session` and off elsewhere. For `load` it is applied on
the read path by `toFormMessages`, which is why a scope conflict arrives as text
already; turn it off to keep the anchor markup the platform sent.

## Slots

`top` and `bottom` sit inside the `<form>`, above and below the fields.
`actionbar` is inside `<NowFormActions>`, so it follows the bar if you move it
to a header. `toast` floats at the top centre of the viewport, portaled to
`<body>`.

**Toast messages are dismissable; nothing else is.** A floating card obstructs
content, so it needs an exit — an inline one scrolls away with the page. That
also means a mandatory-field rollup can't be closed while the save it explains
is still blocked, which is the point.

`hidden` is the fifth value `display` accepts. It isn't a slot: nothing renders,
though `onMessage` still fires, so it's the way to route messages into your own
UI while keeping the form's default save.

### If a slot isn't mounted

A bucket whose slot has no renderer falls through to the next mounted one:

```
action   → actionbar, bottom, top, toast
load     → top, bottom, actionbar, toast
session  → toast, top, bottom, actionbar
```

So a form with `hideActions` and no external bar still shows what blocked a
save — at the bottom of the form instead of nowhere. An explicit `hidden` is
never fallen back from.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/FormMessages.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/FormMessages.example.tsx -->
```tsx
import {
	FormMessages,
	NowForm,
	NowFormProvider,
} from "@servicenow/react-components/NowForm";

export default function Example() {
	return (
		<NowFormProvider>
			{/* A custom header taking the `actionbar` slot, so a save's outcome
			    appears up here instead of at the bottom of the form. */}
			<header style={{ display: "flex", flexDirection: "column", gap: 8 }}>
				<h2>Incident</h2>
				<FormMessages offers="actionbar" />
			</header>

			<NowForm
				table="incident"
				sysId="a1b2c3"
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

## Reaching a slot outside the form

An app header is a *sibling* of the form, so it can't read a context the form
provides to its descendants. Wrap the region in a `<NowFormProvider>` — the
form publishes its service up to it, and any `<FormMessages>` underneath binds
to the nearest form:

```tsx
<NowFormProvider>
	<header>
		<FormMessages offers="actionbar" />
	</header>
	<NowForm table="incident" sysId={sysId} hideActions />
</NowFormProvider>
```

One renderer per slot per form. Two mounts offering the same slot would both
claim its messages and render them twice.

## `onMessage`

Options set placement and how a message's parts are treated. `onMessage`
decides whether a message exists at all, and can move a single one:

```tsx
messageOptions={{
	onMessage: (event) => {
		if (event.operation === "validate") event.preventDefault();
		if (event.operation === "save") event.setDisplay("toast");
	},
}}
```

It fires once per message as it is published — not per render — and receives the
text as it will be rendered, with `stripMarkup` already applied. `operation` is
the handle to branch on: `'load' | 'validate' | 'save' | 'delete' | 'ui-action'`.

There is no option to hide the validation summary, because suppression is this
hook's job. `action.showDetail` exists only because `detail` is a *property* of
a message rather than a message of its own — `preventDefault()` would drop the
whole thing, not just its diagnostic tail.

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/FormMessages.props.generated.md) -->
<!-- The below content is automatically added from ./generated/FormMessages.props.generated.md -->
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `offers` | `OfferedSlot` | Yes | - | Which slot this renderer offers. One renderer per slot per form. |
| `className` | `string` | No | - | Extra class on the stack element. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

The buckets, slots and options, as configured through `messageOptions`:

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/useFormMessages.types.generated.md) -->
<!-- The below content is automatically added from ./generated/useFormMessages.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `MessageBucket` | `'load' \| 'action' \| 'session'` | Which kind of message it is. Selects the options and the default slot. |
| `MessageSlot` | `'top' \| 'bottom' \| 'actionbar' \| 'toast' \| 'hidden'` | Where a message renders. `'hidden'` means no renderer receives it. |
| `MessageLevel` | `'info' \| 'warning' \| 'error'` |  |
| `MessageOperation` | `'load' \| 'validate' \| 'save' \| 'delete' \| 'ui-action'` | What produced a message. Not used to pick a slot — it's the handle `onMessage` matches on. |
| `FormMessageEvent` | `FormMessage & { preventDefault: () => void; setDisplay: (slot: MessageSlot) => void }` | Passed to `onMessage` once per published message. |

### `MessageInput`

A message as published, before the service stamps it.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `operation` | `MessageOperation` | No | - |  |
| `level` | `MessageLevel` | No | `"info"` |  |
| `text` | `string` | Yes | - |  |
| `detail` | `string` | No | - | The server's raw diagnostic, shown per `action.showDetail`. |

### `FormMessage`

A message as stored and returned: render-ready.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `id` | `number` | Yes | - | Stamped on every publish, never reused — this is what makes dismissal work. |
| `bucket` | `MessageBucket` | Yes | - |  |
| `operation` | `MessageOperation` | No | - |  |
| `level` | `MessageLevel` | Yes | - |  |
| `text` | `string` | Yes | - |  |
| `detail` | `string` | No | - |  |
| `displayOverride` | `MessageSlot` | No | - | Set by `onMessage`; wins over the bucket's `display` option. |

### `BucketOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `display` | `MessageSlot` | No | - | Where this bucket's messages go. Defaults to the head of its fallback chain. |
| `stripMarkup` | `boolean` | No | - | Reduce message text to its text content before storing it. |

### `FormMessageOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `load` | `BucketOptions` | No | - |  |
| `action` | `BucketOptions & { showDetail?: boolean }` | No | - |  |
| `session` | `BucketOptions` | No | - |  |
| `onMessage` | `(event: FormMessageEvent) => void` | No | - | Fired once per message as it is published — not per render. Veto with `preventDefault()`, retarget with `setDisplay()`. |

### `MessagesState`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `messages` | `readonly FormMessage[]` | Yes | - |  |
| `nextId` | `number` | Yes | - |  |

### `FormMessagesService`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `set` | `(bucket: MessageBucket, messages: readonly MessageInput[]) => void` | Yes | - | Start a new batch for this bucket: drop what it held, store these. |
| `add` | `(bucket: MessageBucket, messages: readonly MessageInput[]) => void` | Yes | - | Add to the bucket's current batch. |
| `remove` | `(bucket: MessageBucket, match: (message: FormMessage) => boolean) => void` | Yes | - | Drop the messages in a bucket that `match` accepts. For when something invalidates part of what a bucket holds but not all of it; `set(bucket, [])` drops the lot. |
| `dismiss` | `(id: number) => void` | Yes | - | Hide one message. Only the toast renderer offers this to the user. |
| `messagesFor` | `(slot: MessageSlot) => readonly FormMessage[]` | Yes | - | What a renderer offering `slot` should show. Stable, ordered oldest-first. |
| `register` | `(slot: MessageSlot) => () => void` | Yes | - | Announce that a renderer for `slot` is mounted; returns its cleanup. Call from an effect — resolution falls back to another slot while a slot is unregistered. |
<!-- MARKDOWN-AUTO-DOCS:END -->

And this component's own:

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/FormMessages.types.generated.md) -->
<!-- The below content is automatically added from ./generated/FormMessages.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `OfferedSlot` | `Exclude<MessageSlot, 'hidden'>` | A slot a renderer can actually offer. `'hidden'` is an absence, not a place. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Accessibility

Level drives the ARIA role, so severity is announced rather than only coloured:
`error` renders `role="alert"` and interrupts the screen reader, `warning` and
`info` render `role="status"` and wait for a gap in speech. See
[NotificationMessage](./NotificationMessage.md), which is what each message
renders as.

A message is announced when its card mounts, so each one is announced once. A
new save publishes a new batch — new cards, announced again — which is what you
want for a verdict the user is waiting on.
