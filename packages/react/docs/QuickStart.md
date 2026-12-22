# Quick start for apps

The short version of these docs, for a developer or a coding agent who builds an app
with `@servicenow/ui-react`. Read this page first. Then open the page of each
component that you use, and follow its example.

## Imports

- Import each component from its own entry, such as `@servicenow/ui-react/Button`.
  The import also loads the component's styles. You don't add a stylesheet.
- Import `NowForm`, `NowFormProvider`, `NowFormActions`, `FormMessages`, and
  `useFormDirty` together from `@servicenow/ui-react/NowForm`. They share state
  through React context.
- If you use `NowInstanceProvider`, import it from `@servicenow/ui-react`. Import
  every `NowForm`, `NowList`, and data hook below it from `@servicenow/ui-react`
  too. Entries don't share React context, so a provider from one entry is invisible
  to a component from another. See [Import paths](./ImportPaths.md).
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
After a save or a delete, the panel closes and the list loads again.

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
import { useState } from "react";

export default function IncidentsPage() {
	const [openSysId, setOpenSysId] = useState<string | null>(null);
	const [listVersion, setListVersion] = useState(0);

	const closeRecord = () => setOpenSysId(null);

	return (
		<main>
			<Heading level={1}>Incidents</Heading>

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
				onRowClick={(record) => setOpenSysId(record.sysId)}
			/>

			<Dialog
				open={openSysId !== null}
				onOpenChange={(open) => !open && closeRecord()}
			>
				<DialogContent placement="end" size="lg">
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
									onSuccess: () => {
										closeRecord();
										setListVersion((version) => version + 1);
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
- A new `key` remounts `NowList`, so it loads the records again.

## Before you finish

Do these checks on each page that you build.

1. Run the typechecker. A prop that a component doesn't have is a type error. Don't
   add a prop that the component's props table doesn't list.
2. Open the page in a browser. Make sure that the browser console shows no errors or
   warnings when the page loads, and when you save a record.
3. Make sure that the components have their styles. If a button looks like a plain
   browser button, an import is wrong, or a global CSS reset removes the styles. See
   [Styling](./Styling.md#with-tailwind-or-other-cascade-layers).
4. Check the layout:
   - The page has one level-1 `Heading`, and section headings go down one level at a
     time.
   - A tall form is in a container that scrolls.
   - The page works at the smallest window size that you support.
5. Check the empty states:
   - Each `NowList` has an `emptyMessage` that tells the user what is missing.
   - A side panel or a detail area shows content or a message when no record is
     selected. Don't show an empty panel.
6. Check the names and labels:
   - Each `NowList` has a `caption`, and each `Dialog` has a `DialogTitle`.
   - Each icon-only button has an `aria-label`.
   - Each group of controls has a name: a `<fieldset>` and `<legend>` for a
     `RadioGroup`, and `aria-label` for a `ToggleGroup`.
   - Each control that you write yourself inside a `NowForm` field gets its `id`
     from `useFieldA11y()`. See [FieldWrapper](./FieldWrapper.md#accessibility).
7. Use the `--ds-*` design tokens for colors and spacing. Don't write color values
   or pixel spacing directly. See [Styling](./Styling.md).

For the full list of what your app owns, see [Accessibility](./Accessibility.md).
