# DateStepper

Previous day and next day buttons around a date, plus a Today button, for a view that shows one day.

Renders a `<fieldset class="ds-date-stepper">` that holds three [Buttons](./Button.md) and a `<time>`.

## When to use

- Above a schedule, a booking grid, or a floor plan that shows one day at a time.
- To move through days one at a time, with one click back to today.

To let the user pick any date, use an `Input` with `type="date"`.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/DateStepper.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/DateStepper.example.tsx -->
```tsx
import { DateStepper } from "@servicenow/ui-react/DateStepper";
import { useState } from "react";

export default function Example() {
	const [day, setDay] = useState(() => new Date());

	return (
		<div style={{ display: "grid", gap: 16 }}>
			<DateStepper
				aria-label="Bookings for"
				value={day}
				onValueChange={setDay}
			/>

			<DateStepper
				aria-label="Buchungen am"
				value={day}
				onValueChange={setDay}
				locale="de-DE"
				format={{ weekday: "long", day: "numeric", month: "long" }}
				labels={{
					previous: "Vorheriger Tag",
					next: "Nächster Tag",
					today: "Heute",
				}}
				size="sm"
			/>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/DateStepper.props.generated.md) -->
<!-- The below content is automatically added from ./generated/DateStepper.props.generated.md -->
Also accepts every prop of `React.FieldsetHTMLAttributes<HTMLFieldSetElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `Date` | Yes | - | The date shown, whose time of day every button keeps. |
| `onValueChange` | `(value: Date) => void` | Yes | - | Called with the new date when the user steps a day or picks today. |
| `locale` | `string` | No | - | BCP 47 locale for the date text, such as `"de-DE"`, instead of the browser's locale. |
| `format` | `Intl.DateTimeFormatOptions` | No | `{ weekday: "short", month: "short", day: "numeric", year: "numeric" }` | `Intl.DateTimeFormat` options for the date text. |
| `labels` | `Partial<DateStepperLabels>` | No | - | Replaces the English button text and screen-reader labels. |
| `size` | `ButtonSize` | No | `"md"` | Size of the buttons. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/DateStepper.types.generated.md) -->
<!-- The below content is automatically added from ./generated/DateStepper.types.generated.md -->
### `DateStepperLabels`

The text of the three buttons, for translation.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `previous` | `string` | Yes | `"Previous day"` | Accessible name of the button that goes back one day. |
| `next` | `string` | Yes | `"Next day"` | Accessible name of the button that goes forward one day. |
| `today` | `string` | Yes | `"Today"` | Visible text of the button that goes to the current day. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Value and time of day

`DateStepper` is controlled. It shows `value` and calls `onValueChange` with a new
`Date`. It never changes the `Date` that you give it.

- **Previous day** and **Next day** move the date by one calendar day in local time.
  The date stays correct across months, years, and daylight saving time changes.
- **Today** sets the date to the current day.
- All three buttons keep the time of day of `value`. To work with days only, set
  `value` to midnight.

## Date format

The date text comes from `Intl.DateTimeFormat`. By default, it uses the browser's
locale and shows the short weekday, month, day, and year, such as "Tue, Dec 22, 2026".
Set `locale` and `format` to change it:

```tsx
<DateStepper
	value={day}
	onValueChange={setDay}
	locale="de-DE"
	format={{ weekday: "long", day: "numeric", month: "long" }}
/>
```

The `<time>` element also has a `dateTime` attribute in `YYYY-MM-DD` format.

Do not set `timeZone` in `format`. The buttons and the `dateTime` attribute use local
time, so the date text can show a different day.

## Accessibility

- The `<fieldset>` is a group with the accessible name "Date". Set `aria-label` to name what the
  date controls, such as `aria-label="Bookings for"`.
- The arrow buttons have no visible text. Their accessible names are "Previous day"
  and "Next day".
- The date text is a polite live region. A screen reader reads the new date after
  each step.
- The buttons are native `<button>` elements. Tab moves between them, and Enter and
  Space press them.
- The button text is English by default. Set `labels` to translate it. See
  [Localization](./Localization.md).
