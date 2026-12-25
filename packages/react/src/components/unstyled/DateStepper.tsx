import { ChevronLeftIcon, ChevronRightIcon } from "@radix-ui/react-icons";
import type React from "react";
import { cx } from "../../lib/cx";
import { Button, type ButtonSize } from "./Button";

/** The text of the three buttons, for translation. */
export interface DateStepperLabels {
	/**
	 * Accessible name of the button that goes back one day.
	 * @default "Previous day"
	 */
	previous: string;
	/**
	 * Accessible name of the button that goes forward one day.
	 * @default "Next day"
	 */
	next: string;
	/**
	 * Visible text of the button that goes to the current day.
	 * @default "Today"
	 */
	today: string;
}

export interface DateStepperProps
	extends React.FieldsetHTMLAttributes<HTMLFieldSetElement> {
	/** The date shown, whose time of day every button keeps. */
	value: Date;
	/** Called with the new date when the user steps a day or picks today. */
	onValueChange: (value: Date) => void;
	/** BCP 47 locale for the date text, such as `"de-DE"`, instead of the browser's locale. */
	locale?: string;
	/**
	 * `Intl.DateTimeFormat` options for the date text.
	 * @default { weekday: "short", month: "short", day: "numeric", year: "numeric" }
	 */
	format?: Intl.DateTimeFormatOptions;
	/** Replaces the English button text and screen-reader labels. */
	labels?: Partial<DateStepperLabels>;
	/**
	 * Size of the buttons.
	 * @default "md"
	 */
	size?: ButtonSize;
}

const defaultLabels: DateStepperLabels = {
	previous: "Previous day",
	next: "Next day",
	today: "Today",
};

const defaultFormat: Intl.DateTimeFormatOptions = {
	weekday: "short",
	month: "short",
	day: "numeric",
	year: "numeric",
};

function addDays(date: Date, days: number): Date {
	const shifted = new Date(date);
	shifted.setDate(shifted.getDate() + days);
	return shifted;
}

function todayAtTimeOf(date: Date): Date {
	const today = new Date();
	today.setHours(
		date.getHours(),
		date.getMinutes(),
		date.getSeconds(),
		date.getMilliseconds(),
	);
	return today;
}

function isoDay(date: Date): string {
	const pad = (n: number) => String(n).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function DateStepper({
	value,
	onValueChange,
	locale,
	format = defaultFormat,
	labels,
	size = "md",
	className,
	"aria-label": ariaLabel = "Date",
	...rest
}: DateStepperProps) {
	const text = { ...defaultLabels, ...labels };
	const formatted = new Intl.DateTimeFormat(locale, format).format(value);
	return (
		<fieldset
			aria-label={ariaLabel}
			className={cx("ds-date-stepper", className)}
			{...rest}
		>
			<Button
				iconOnly
				variant="tertiary"
				size={size}
				aria-label={text.previous}
				onClick={() => onValueChange(addDays(value, -1))}
			>
				<ChevronLeftIcon />
			</Button>
			<time
				className="ds-date-stepper__date"
				dateTime={isoDay(value)}
				aria-live="polite"
				aria-atomic="true"
			>
				{formatted}
			</time>
			<Button
				iconOnly
				variant="tertiary"
				size={size}
				aria-label={text.next}
				onClick={() => onValueChange(addDays(value, 1))}
			>
				<ChevronRightIcon />
			</Button>
			<Button
				variant="secondary"
				size={size}
				onClick={() => onValueChange(todayAtTimeOf(value))}
			>
				{text.today}
			</Button>
		</fieldset>
	);
}
