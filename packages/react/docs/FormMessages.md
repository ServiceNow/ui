# FormMessages

Where a form's messages go. `<NowForm>` holds one message service, sorts
everything it has to say into three buckets, and renders each bucket in the placement
you choose.

```ts
import { FormMessages } from "@servicenow/ui-react/NowForm";
```

`<FormMessages>` itself is only needed when you want to host a placement somewhere
the form isn't — a custom header, a side panel. The form already mounts `top`,
`bottom` and `toast` internally, and `<NowFormActions>` mounts `actionbar`, so
most forms configure placement through
[`messageOptions`](./NowForm.md) and never render this directly.

## Buckets

Every form-level message belongs to exactly one bucket, which decides its
default placement and which options apply.

| Bucket | What it holds | Default placement |
| --- | --- | --- |
| `load` | What came back with the record — a scope conflict, the record's last error | `top` |
| `action` | What happened when the user acted — a blocked save, the mandatory-field rollup, a UI Action failing, "the server replaced what you entered" | `actionbar` |
| `session` | What the business rules said for themselves, via `gs.addInfoMessage` | `toast` |

Per-field validation errors are not messages — they render at their field and
are unaffected by any of this.

`stripMarkup` defaults on for `load` and `session`, and off for `action`. For `load` it is applied on
the read path by `toFormMessages`, which is why a scope conflict arrives as text
already; turn it off to keep the anchor markup the platform sent.

## Placements

`top` and `bottom` sit inside the `<form>`, above and below the fields.
`actionbar` is inside `<NowFormActions>`, so it follows the bar if you move it
to a header — and it only exists while a bar actually renders. A
`<NowFormActions>` with no visible actions (e.g. under `mode="display"`) renders
nothing, so its `actionbar` isn't offered and messages fall back. `toast` floats at the top centre of the viewport, portaled to
`<body>`.

**Toast messages are dismissable; nothing else is.** A floating card obstructs
content, so it needs an exit — an inline one scrolls away with the page. That
also means a mandatory-field rollup can't be closed while the save it explains
is still blocked, which is the point.

`hidden` is the fifth value `display` accepts. It isn't a placement: nothing renders,
though `onMessage` still fires, so it's the way to route messages into your own
UI while keeping the form's default save.

### If a placement isn't mounted

A bucket whose placement has no renderer falls through to the next mounted one:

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

## Reaching a placement outside the form

An app header is a *sibling* of the form, so it can't read a context the form
provides to its descendants. Wrap the region in a `<NowFormProvider>` — the
form publishes its service up to it, and any `<FormMessages>` underneath binds
to the nearest form:

```tsx
<NowFormProvider>
	<header>
		<FormMessages offers="actionbar" />
	</header>
	<NowForm table="incident" sysId={sysId} actions={{ hideActions: true }} />
</NowFormProvider>
```

One renderer per placement per form. Two mounts offering the same placement would both
claim its messages and render them twice — and the form's own footer bar is one
of those mounts, which is why both examples above hide it with `hideActions`.
Registration isn't reference-counted either:
if two renderers offer the same placement and one unmounts, the placement is
unregistered and its messages fall back even though the other is still mounted.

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

It fires as each message is published — not per render — and receives the
text as it will be rendered, with `stripMarkup` already applied. `operation` is
the handle to branch on: `'load' | 'validate' | 'save' | 'delete' | 'ui-action'`.
It runs inside a React state updater, so under `<StrictMode>` in development it
can fire twice for the same message — keep it free of side effects.

There is no option to hide the validation summary, because suppression is this
hook's job. `action.showDetail` exists only because `detail` is a *property* of
a message rather than a message of its own — `preventDefault()` would drop the
whole thing, not just its diagnostic tail.

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/FormMessages.props.generated.md) -->
<!-- The below content is automatically added from ./generated/FormMessages.props.generated.md -->
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `offers` | `OfferedPlacement` | Yes | - | Which placement this renderer offers. One renderer per placement per form. |
| `className` | `string` | No | - | Extra class on the stack element. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

The buckets, placements and options, as configured through `messageOptions`:

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/useFormMessages.types.generated.md) -->
<!-- The below content is automatically added from ./generated/useFormMessages.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `MessageBucket` | `'load' \| 'action' \| 'session'` | Which kind of message it is. Selects the options and the default placement. |
| `MessagePlacement` | `'top' \| 'bottom' \| 'actionbar' \| 'toast' \| 'hidden'` | Where a message renders. `'hidden'` means no renderer receives it. |
| `MessageLevel` | `'neutral' \| 'caution' \| 'negative'` |  |
| `MessageOperation` | `'load' \| 'validate' \| 'save' \| 'delete' \| 'ui-action'` | What produced a message. Not used to pick a placement — it's the handle `onMessage` matches on. |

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
| `stripMarkup` | `boolean` | No | - | Reduce message text to its text content before storing it. |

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

And this component's own:

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/FormMessages.types.generated.md) -->
<!-- The below content is automatically added from ./generated/FormMessages.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `OfferedPlacement` | `Exclude<MessagePlacement, 'hidden'>` | A placement a renderer can actually offer. `'hidden'` is an absence, not a place. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Accessibility

Level drives the ARIA role, so severity is announced rather than only coloured:
`negative` renders `role="alert"` and interrupts the screen reader, `caution` and
`neutral` render `role="status"` and wait for a gap in speech. See
[NotificationMessage](./NotificationMessage.md), which is what each message
renders as.

A message is announced when its card mounts, so each one is announced once. A
new save publishes a new batch — new cards, announced again — which is what you
want for a verdict the user is waiting on.
