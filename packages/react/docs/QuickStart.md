# Quick start for apps

The short version of these docs, for a developer or a coding agent who builds an app
with `@servicenow/ui-react`. Read this page first. Then open the page of each
component that you use, and follow its example.

## Imports

- Import each component from its own entry, such as `@servicenow/ui-react/Button`.
  The import also loads the component's styles. No separate
  stylesheet import is necessary.
- Import `NowForm`, `NowFormProvider`, `NowFormActions`, `FormMessages`, and
  `useFormDirty` together from `@servicenow/ui-react/NowForm`. They share state
  through React context.
- If you use `NowInstanceProvider`, import it from `@servicenow/ui-react`. Import
  every `NowForm`, `NowList`, and data hook below it from `@servicenow/ui-react`
  too. Entries don't share React context. A provider from one entry is
  invisible to a component from another. See [Import paths](./ImportPaths.md).
- Use the styled entries or the unstyled entries for a component, not both. See
  [Styling](./Styling.md).

## The components most pages need

| To | Use |
| --- | --- |
| Show, edit, or create a record | [NowForm](./NowForm.md) with `table` and `sysId` |
| Show a table's records | [NowList](./NowList.md) with `table` and `caption` |
| Title the page and its sections | [Heading](./Heading.md) |
| Start an action | [Button](./Button.md) |
| Show a record next to a list | [Dialog](./Dialog.md) with `placement="end"` |
| Confirm a destructive action | [AlertDialog](./AlertDialog.md) |
| Show a status | [Badge](./Badge.md) |
| Show a message for the page | [NotificationMessage](./NotificationMessage.md) |
| Group related content | [Card](./Card.md) and [Tabs](./Tabs.md) |

Before you build a form or a list from `Input`, `Select`, and a `<table>`, use
`NowForm` or `NowList`. They load the schema and the records, validate, save, sort,
filter, and page for you.

## A list with a record panel

This page lists open incidents. A click on a row opens the record in a side panel.
After a save or a delete, the list loads again. A delete also closes the panel. A
save leaves the panel open. The user can then read the form's messages. When the
panel closes, focus goes back to the list.

```tsx
import {
	Dialog,
	DialogBody,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@servicenow/ui-react/Dialog";
import { Heading } from "@servicenow/ui-react/Heading";
import { NowForm } from "@servicenow/ui-react/NowForm";
import { NowList } from "@servicenow/ui-react/NowList";
import { useRef, useState } from "react";

export default function IncidentsPage() {
	const [openSysId, setOpenSysId] = useState<string | null>(null);
	const [listVersion, setListVersion] = useState(0);
	const openerRef = useRef<HTMLElement | null>(null);
	const listAreaRef = useRef<HTMLDivElement>(null);

	const openRecord = (sysId: string) => {
		openerRef.current =
			document.activeElement instanceof HTMLElement
				? document.activeElement
				: null;
		setOpenSysId(sysId);
	};
	const closeRecord = () => setOpenSysId(null);
	const focusOpener = (event: Event) => {
		event.preventDefault();
		const opener = openerRef.current;
		if (opener?.isConnected) opener.focus();
		else listAreaRef.current?.focus();
	};

	return (
		<main>
			<Heading level={1}>Incidents</Heading>

			<div ref={listAreaRef} tabIndex={-1}>
				<NowList
					key={listVersion}
					table="incident"
					query="active=true"
					caption="Open incidents"
					emptyMessage="No open incidents."
					columns={[
						{ field: "number", label: "Number", width: 120 },
						{ field: "short_description", label: "Summary" },
						{ field: "assigned_to", label: "Assigned to" },
					]}
					onRowClick={(record) => openRecord(record.sysId)}
				/>
			</div>

			<Dialog
				open={openSysId !== null}
				onOpenChange={(open) => !open && closeRecord()}
			>
				<DialogContent
					placement="end"
					size="lg"
					onCloseAutoFocus={focusOpener}
				>
					<DialogHeader>
						<DialogTitle>Incident</DialogTitle>
						<DialogDescription>Edit the incident and save.</DialogDescription>
					</DialogHeader>
					<DialogBody>
						{openSysId ? (
							<NowForm
								table="incident"
								sysId={openSysId}
								actions={{
									onSuccess: (event) => {
										setListVersion((version) => version + 1);
										if (event.operation === "delete") closeRecord();
									},
								}}
							/>
						) : null}
					</DialogBody>
				</DialogContent>
			</Dialog>
		</main>
	);
}
```

- `NowForm` in table mode loads the record's fields and layout from the instance, and
  saves to it. To change one field, add a `NowField` child. See
  [NowField](./NowField.md).
- To guard navigation when the form has unsaved changes, see
  [Dirty tracking](./NowForm.md#dirty-tracking).
- To load the records again, give `NowList` a new `key`.
- A `Dialog` without a `DialogTrigger` has no element to return focus to. In
  `onCloseAutoFocus`, focus the row that opened the panel. If a save loaded the
  list again, that row is gone, so focus the area around the list.

## Before you finish

Do these checks on each page that you build.

1. Run the typechecker. A prop that a component doesn't have is a type error. Use only
   the props that the component's props table lists.
2. Open the page in a browser. Make sure that the browser console shows no errors
   when the page loads, and when you save a record. Read each warning, and fix those
   that your code causes. To automate this check, copy the
   [smoke test](https://github.com/ServiceNow/ui/blob/master/examples/react/list-form-app/scripts/smoke.mjs).
3. Make sure that the components have their styles. If a button looks like a plain
   browser button, an import is wrong, or a global CSS reset removes the styles. See
   [Styling](./Styling.md#with-tailwind-or-other-cascade-layers).
4. Check the layout:
   - The page has one level-1 `Heading`, and section headings go down one level at a
     time.
   - If a form is taller than its container, the container scrolls.
   - The page works at the smallest window size that you support.
5. Check the empty states:
   - Each `NowList` has an `emptyMessage` that tells the user what is missing.
   - If no record is selected, a side panel or a detail area shows content or a
     message.
6. Check the names and labels:
   - Each `NowList` has a `caption`.
   - Each `Dialog` has a `DialogTitle`.
   - Each icon-only button has an `aria-label`.
   - Each group of controls has a name: a `<fieldset>` and `<legend>` for a
     `RadioGroup`, and `aria-label` for a `ToggleGroup`.
   - If you write your own control inside a `NowForm` field, take its `id`
     from `useFieldA11y()`. See [FieldWrapper](./FieldWrapper.md#accessibility).
7. Use the `--ds-*` design tokens for colors and spacing, in place of literal color
   and pixel values. See [Styling](./Styling.md).

For the full list of what your app owns, see [Accessibility](./Accessibility.md).
