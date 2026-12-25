# DatePicker

A text field for a date, or a date and time, with a calendar in a popover.

Renders `<input type="text">` with a calendar button at its trailing edge. The button opens a [Popover](./Popover.md) with a month grid (`<table role="grid">`).

## When to use

- For a date that the user types or picks, such as a due date or a start date.
- With `withTime`, for a date and a time of day together, such as an opened time.

[NowForm](./NowForm.md) renders a DatePicker for each `date` and `date-time` field. For a time of day without a date, use [Input](./Input.md) with `type="time"`.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/DatePicker.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/DatePicker.example.tsx -->
```tsx
import { DatePicker } from "@servicenow/ui-react/DatePicker";
import { Field } from "@servicenow/ui-react/Input";
import { useState } from "react";

export default function Example() {
	const [due, setDue] = useState<string | undefined>("2026-08-18");
	const [opened, setOpened] = useState<string | undefined>("2026-08-18T09:30");

	return (
		<div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 320 }}>
			<Field label="Due date" htmlFor="example-due">
				<DatePicker id="example-due" value={due} onValueChange={setDue} />
			</Field>

			<Field label="Opened" htmlFor="example-opened">
				<DatePicker
					id="example-opened"
					withTime
					value={opened}
					onValueChange={setOpened}
				/>
			</Field>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/DatePicker.props.generated.md) -->
<!-- The below content is automatically added from ./generated/DatePicker.props.generated.md -->
A text field for a date, or a date and time, with a calendar in a popover. The value is a plain `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm[:ss]` string, with no time zone.

Also accepts every prop of `Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' \| 'defaultValue' \| 'onChange' \| 'type' \| 'size'>` (from `typescript`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | No | - | The date as `YYYY-MM-DD`, or as `YYYY-MM-DDTHH:mm[:ss]` with `withTime`. |
| `defaultValue` | `string` | No | - | The starting value when the picker is uncontrolled. |
| `onValueChange` | `(value: string) => void` | No | - | Called with the new value, with `undefined` when the field is cleared, or with the typed text when it is not a date. |
| `withTime` | `boolean` | No | `false` | Pick a time of day as well as a date. |
| `locale` | `string` | No | - | BCP 47 locale for month and weekday names. Defaults to the browser's locale. |
| `labels` | `Partial<DatePickerLabels>` | No | - | Text for the picker's buttons; each key falls back to English. |
| `size` | `InputSize` | No | `"md"` | Height/padding scale of the text field. |
| `invalid` | `boolean` | No | - | Mark the field as failing validation. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/DatePicker.types.generated.md) -->
<!-- The below content is automatically added from ./generated/DatePicker.types.generated.md -->
### `DatePickerLabels`

Text for the picker's buttons and controls, for apps that are not in English.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `trigger` | `string` | Yes | - | Accessible name of the button that opens the calendar, and of the calendar dialog. |
| `previousMonth` | `string` | Yes | - | Accessible name of the previous-month button. |
| `nextMonth` | `string` | Yes | - | Accessible name of the next-month button. |
| `time` | `string` | Yes | - | Label of the time input in a date-time picker. |
| `done` | `string` | Yes | - | Text of the button that closes a date-time picker. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props notes

- `ref`, `id`, `name`, `required`, `aria-*`, and the other input attributes go to the text field.
- `className` goes to the `<span class="ds-input-wrap ds-datepicker">` around the text field and the button.
- `readOnly` and `disabled` also disable the calendar button, and close the calendar if it is open.

## Value format

The value is a plain string with no time zone:

| Mode | Value | Text field |
| --- | --- | --- |
| Date | `2026-08-18` | `2026-08-18` |
| `withTime` | `2026-08-18T09:30` or `2026-08-18T09:30:00` | `2026-08-18 09:30` |

`onValueChange` receives:

- The value in the format above, when the typed text is a real date. The text field accepts a space or a `T` between the date and the time.
- `undefined`, when the user clears the field.
- The typed text, when it is not a date. Validation can then flag it. Inside a NowForm, the field shows "Enter a valid date".

Pass `value` and `onValueChange` to control the picker, or `defaultValue` to leave it uncontrolled. A controlled picker with `value={undefined}` shows an empty field.

## Calendar

- The calendar opens on the month of the value, or on the current month.
- A click on a day selects it. In date mode, the calendar then closes.
- With `withTime`, the calendar stays open. Set the time in the input below the grid. **Done** closes the calendar. If you pick a day before you set a time, the picker uses `00:00`.
- Month and weekday names come from `Intl.DateTimeFormat` in `locale`, or in the browser's locale. The week starts on the locale's first day, where the browser reports it (`Intl.Locale` week info). Otherwise it starts on Sunday.

## Accessibility

The calendar follows the WAI-ARIA [date picker dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) pattern:

- The calendar button and the dialog have the name "Choose date". Use `labels` to change it.
- When the calendar opens, focus goes to the selected day, or to today.
- A screen reader announces the new month, because the month heading is a live region.
- Each day button has the full date as its name. Today has `aria-current="date"`. The selected day's cell has `aria-selected="true"`.

| Key | Action |
| --- | --- |
| Left Arrow / Right Arrow | Previous or next day |
| Up Arrow / Down Arrow | Same day of the previous or next week |
| Home / End | First or last day of the week |
| Page Up / Page Down | Same day of the previous or next month |
| Shift + Page Up / Shift + Page Down | Same day of the previous or next year |
| Enter / Space | Select the focused day |
| Escape | Close the calendar and return focus to the calendar button |

Give the text field a name with [`Field`](./Input.md) and `htmlFor`, or with `aria-label`.
