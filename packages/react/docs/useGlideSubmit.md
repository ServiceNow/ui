# useGlideSubmit

Returns a `submit` function that inserts or updates one record through the instance's
GlideRecord UI endpoint (`/api/now/ui/glideRecord`). The `sysId` argument picks insert or
update, and the result reports values the server didn't keep.

```ts
import { useGlideSubmit } from "@servicenow/ui-react/hooks/useGlideSubmit";
```

```ts
function useGlideSubmit(
	table: string,
	sysId: string,
	options: SaveRecordOptions = {},
): UseGlideSubmitResult;
```

## When to use

- You drive Save yourself from a schema-mode [NowForm](./NowForm.md).
- You save from a hand-built form and want the insert/update split, partial-save detection and
  normalized errors.

NowForm in table mode calls `useGlideSubmit` itself and fills in `ignoreFields` and `baseline`
(see [NowForm: Submit](./NowForm.md#submit)).

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useGlideSubmit.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useGlideSubmit.example.tsx -->
```tsx
import { useGlideSubmit } from "@servicenow/ui-react/hooks/useGlideSubmit";
import { NowForm } from "@servicenow/ui-react/NowForm";
import type { JSONSchema7 } from "json-schema";
import { useState } from "react";

const schema: JSONSchema7 = {
	type: "object",
	properties: {
		short_description: { type: "string", title: "Summary" },
		description: { type: "string", title: "Description" },
	},
	required: ["short_description"],
};

export default function Example() {
	const [data, setData] = useState<Record<string, unknown>>({});
	// `"-1"` (or "") means "new record", so `submit` inserts and resolves with
	// the new sys_id. An existing sys_id updates in place.
	const [sysId, setSysId] = useState("-1");
	const { submit, status } = useGlideSubmit("incident", sysId);

	return (
		<NowForm
			schema={schema}
			data={data}
			onChange={setData}
			actions={{
				submit: {
					label: status === "saving" ? "Saving…" : "Save",
					onSubmit: async (event) => {
						// A rejected save rethrows here; NowForm catches it and shows
						// the user-safe message as its submit error.
						const result = await submit(event.data);
						// The row was written, but a rule replaced some values.
						if (result.status === "partial") {
							event.setFieldErrors(result.fieldErrors);
						}
						// After an insert, switch to the new sys_id so later saves update.
						if (result.sysId) setSysId(result.sysId);
					},
				},
			}}
		/>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Result

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/useGlideSubmit.types.generated.md) -->
<!-- The below content is automatically added from ./generated/useGlideSubmit.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `SubmitStatus` | `'idle' \| 'saving' \| 'error'` | `"saving"` while a request is in flight, `"error"` after a rejected save until the next `submit`, `"idle"` otherwise. |

### `SubmitResult`

Result of a save.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `sysId` | `string` | No | - | The new record's sys_id, on insert. Absent on update. |
| `status` | `'success' \| 'partial'` | Yes | - | `'partial'` when the server didn't keep every submitted value. |
| `fieldErrors` | `Record<string, string[]>` | Yes | - | Per-field reasons, keyed by field name, ready to merge into a form's inline errors. |
| `fieldWriteErrors` | `FieldWriteError[]` | Yes | - | The same reasons with their full detail (submitted vs. stored value). |
| `serverValues` | `Record<string, string>` | Yes | - | Raw stored values for the fields whose stored value differs from what was submitted. Empty when the server kept everything. |
| `serverMessages` | `ValidationFormMessage[]` | Yes | - | What the rules that ran said, via `gs.addInfoMessage`. Not a failure signal: a rule may narrate a save it allowed. |

### `UseGlideSubmitResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `submit` | `(data: Record<string, unknown>) => Promise<SubmitResult>` | Yes | - | Insert (`sysId` is `""` or `"-1"`) or update the record with `data`. Rejects with a `GlideWriteFailure` after setting `error`: an `Error` whose `.glideError` is the normalized `GlideWriteError` and whose `.cause` is the original error. Identity changes only when `table`, `sysId` or the provider's instance changes. |
| `status` | `SubmitStatus` | Yes | - |  |
| `error` | `GlideWriteError \| null` | Yes | - | The last failure: show `error.message`, branch on `error.kind`, and prefer `error.serverMessages` when a rule explained the refusal itself. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Insert vs. update

| `sysId` | Request | `SubmitResult.sysId` |
| --- | --- | --- |
| `""` or `"-1"` | `POST /api/now/ui/glideRecord/{table}` | The new record's sys_id, when the server returns one |
| Any other value | `PUT /api/now/ui/glideRecord/{table}/{sysId}` | Absent |

The request body is `data` as passed, serialized as JSON. Both requests send the header
`X-WantSessionNotificationMessages: true`, plus your configured auth headers. For a
cross-origin instance, its CORS rules must allow `POST`, `PUT` and those headers.

```ts
const { sysId } = await submit(data);
if (sysId) navigate(`/incident/${sysId}`);
```

## Partial saves

A business rule (a server-side script that runs on insert or update) can replace a submitted
value while the write still succeeds. `submit` detects this by comparing each submitted field
with the record the server echoes back. A field that differs resolves as follows:

- `status` is `"partial"` instead of `"success"`.
- `fieldErrors[field]` gets `"The server saved a different value."`.
- `fieldWriteErrors` gets `{ field, message, value, submitted }`.
- `serverValues[field]` holds the stored raw value.

The comparison skips fields listed in `ignoreFields` and fields the response omits. With a
`baseline`, it also skips fields whose submitted value equals the baseline value. Numbers compare
numerically (`"1.50"` equals `1.5`), and date/time strings compare after normalizing to
`YYYY-MM-DD HH:mm:ss`. An update whose response carries no record resolves as `"success"`.

## Options

| Option | Type | Purpose |
| --- | --- | --- |
| `ignoreFields` | `string[]` | Fields left out of the comparison. Journal fields (`work_notes`, `comments`) need this: the write succeeds but the column reads back empty. Build the list with `isJournalInternalType(prop["x-snc-internal-type"])` from `@servicenow/nui-core`. |
| `baseline` | `Record<string, unknown>` | The record as loaded. Without it, a value the server derives (such as `priority` from `impact` and `urgency`) reports as discarded input. |

`submit` reads `options` at call time, so a fresh object on every render keeps `submit`
stable and uses the latest values. `submit` changes identity only when `table`, `sysId` or the
provider's instance changes. `useGlideSubmit` ignores `options.instance` and uses the nearest
[NowInstanceProvider](./NowInstanceProvider.md).

A provider reaches the hook only when both come from one barrel, because the `/hooks/*` subpath bundles its own context. See [Import paths](./README.md#import-paths).

## Status and errors

| Moment | `status` | `error` |
| --- | --- | --- |
| First render | `"idle"` | `null` |
| `submit` called | `"saving"` | cleared to `null` |
| Resolves (`"success"` or `"partial"`) | `"idle"` | `null` |
| Rejects | `"error"` (until the next `submit`) | a `GlideWriteError` |

`error.kind` classifies the failure. `error.message` is a fixed, user-safe string per kind:

| `kind` | When |
| --- | --- |
| `"business-rule-abort"` | A business rule aborted the write. `error.businessRule` names the rule when the server does. |
| `"acl"` | An access control denied the write (HTTP `401`/`403`, or ACL text in the response). |
| `"not-found"` | HTTP `404`. |
| `"validation"` | HTTP `400`/`409`/`422`, or a failure body with server detail and no HTTP error status. |
| `"transport"` | No response, or HTTP `5xx`. |
| `"unknown"` | Anything else. A non-HTTP `Error` keeps its own `message`. |

`error.serverMessages` holds what a refusing rule said through `gs.addErrorMessage`. Prefer it
over `error.message`. `error.detail` keeps the server's raw text for logs, and `error.cause`
holds the original thrown value.

`submit` rejects with the original error after setting `error`. For a server failure that error
is a `GlideWriteFailure` (an `Error` with the user-safe `message` and the `GlideWriteError` on
`.glideError`). Inside NowForm's `actions.submit.onSubmit`, a throw skips the default save,
becomes the form's `submitError`, and fires `onError`. Elsewhere, catch the rejection.

## Concurrency and unmount

- `useGlideSubmit` has no double-submit guard. Each call sends its own request, and `status`
  reflects whichever call settled last. Disable Save while `status === "saving"`.
- Unmounting doesn't cancel an in-flight save. The server still writes the record.
