import {
	CalendarIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
} from "@radix-ui/react-icons";
import React, { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cx } from "../../lib/cx";
import { Button } from "./Button";
import { Input, type InputSize } from "./Input";
import {
	Popover,
	PopoverAnchor,
	PopoverClose,
	PopoverContent,
	PopoverTrigger,
} from "./Popover";

/** Text for the picker's buttons and controls, for apps that are not in English. */
export type DatePickerLabels = {
	/** Accessible name of the button that opens the calendar, and of the calendar dialog. */
	trigger: string;
	/** Accessible name of the previous-month button. */
	previousMonth: string;
	/** Accessible name of the next-month button. */
	nextMonth: string;
	/** Label of the time input in a date-time picker. */
	time: string;
	/** Text of the button that closes a date-time picker. */
	done: string;
};

const DEFAULT_LABELS: DatePickerLabels = {
	trigger: "Choose date",
	previousMonth: "Previous month",
	nextMonth: "Next month",
	time: "Time",
	done: "Done",
};

export interface DatePickerProps
	extends Omit<
		React.InputHTMLAttributes<HTMLInputElement>,
		"value" | "defaultValue" | "onChange" | "type" | "size"
	> {
	/** The date as `YYYY-MM-DD`, or as `YYYY-MM-DDTHH:mm[:ss]` with `withTime`. */
	value?: string;
	/** The starting value when the picker is uncontrolled. */
	defaultValue?: string;
	/** Called with the new value, with `undefined` when the field is cleared, or with the typed text when it is not a date. */
	onValueChange?: (value: string | undefined) => void;
	/**
	 * Pick a time of day as well as a date.
	 * @default false
	 */
	withTime?: boolean;
	/** BCP 47 locale for month and weekday names. Defaults to the browser's locale. */
	locale?: string;
	/** Text for the picker's buttons; each key falls back to English. */
	labels?: Partial<DatePickerLabels>;
	/**
	 * Height/padding scale of the text field.
	 * @default "md"
	 */
	size?: InputSize;
	/** Mark the field as failing validation. */
	invalid?: boolean;
}

type CalendarDate = { year: number; month: number; day: number };

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATE_TIME_RE = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}(?::\d{2})?)$/;
const DAYS_PER_WEEK = 7;
const WEEKS_SHOWN = 6;

function toUtc({ year, month, day }: CalendarDate): Date {
	return new Date(Date.UTC(year, month, day));
}

function fromUtc(date: Date): CalendarDate {
	return {
		year: date.getUTCFullYear(),
		month: date.getUTCMonth(),
		day: date.getUTCDate(),
	};
}

function addDays(date: CalendarDate, days: number): CalendarDate {
	return fromUtc(toUtc({ ...date, day: date.day + days }));
}

function daysInMonth(year: number, month: number): number {
	return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

function addMonths(date: CalendarDate, months: number): CalendarDate {
	const first = fromUtc(toUtc({ ...date, day: 1, month: date.month + months }));
	return {
		...first,
		day: Math.min(date.day, daysInMonth(first.year, first.month)),
	};
}

function sameDay(a: CalendarDate | null, b: CalendarDate | null): boolean {
	return (
		!!a && !!b && a.year === b.year && a.month === b.month && a.day === b.day
	);
}

function pad(n: number, width = 2): string {
	return String(n).padStart(width, "0");
}

function formatIsoDate({ year, month, day }: CalendarDate): string {
	return `${pad(year, 4)}-${pad(month + 1)}-${pad(day)}`;
}

function parseIsoDate(text: string): CalendarDate | null {
	const match = DATE_RE.exec(text);
	if (!match) return null;
	const date = {
		year: Number(match[1]),
		month: Number(match[2]) - 1,
		day: Number(match[3]),
	};
	return sameDay(fromUtc(toUtc(date)), date) ? date : null;
}

function isValidTime(time: string): boolean {
	const [h, m, s = 0] = time.split(":").map(Number);
	return h < 24 && m < 60 && s < 60;
}

type ParsedValue = { date: CalendarDate; time: string | null };

function parseValue(text: string, withTime: boolean): ParsedValue | null {
	if (!withTime) {
		const date = parseIsoDate(text);
		return date ? { date, time: null } : null;
	}
	const match = DATE_TIME_RE.exec(text);
	if (!match || !isValidTime(match[2])) return null;
	const date = parseIsoDate(match[1]);
	return date ? { date, time: match[2] } : null;
}

function formatValue(date: CalendarDate, time: string | null): string {
	return time ? `${formatIsoDate(date)}T${time}` : formatIsoDate(date);
}

/** The value the text field shows: Glide's space separator, not the `T`. */
function displayText(value: string | undefined): string {
	return (value ?? "").replace("T", " ");
}

/** Commits typed text: canonical when it parses, `undefined` when empty, else as typed so validation flags it. */
function valueFromText(text: string, withTime: boolean): string | undefined {
	const trimmed = text.trim();
	if (trimmed === "") return undefined;
	const parsed = parseValue(trimmed, withTime);
	return parsed ? formatValue(parsed.date, parsed.time) : trimmed;
}

function today(): CalendarDate {
	const now = new Date();
	return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
}

type WeekInfoLocale = Intl.Locale & {
	getWeekInfo?: () => { firstDay: number };
	weekInfo?: { firstDay: number };
};

/** 0 for Sunday through 6 for Saturday. Falls back to Sunday where `Intl.Locale` has no week data. */
function firstDayOfWeek(locale: string | undefined): number {
	try {
		const info = new Intl.Locale(
			locale ?? new Intl.DateTimeFormat().resolvedOptions().locale,
		) as WeekInfoLocale;
		const firstDay = (info.getWeekInfo?.() ?? info.weekInfo)?.firstDay;
		return firstDay === undefined ? 0 : firstDay % DAYS_PER_WEEK;
	} catch {
		return 0;
	}
}

function monthGrid(visible: CalendarDate, weekStart: number): CalendarDate[][] {
	const first = { ...visible, day: 1 };
	const lead = (toUtc(first).getUTCDay() - weekStart + DAYS_PER_WEEK) % 7;
	const start = addDays(first, -lead);
	return Array.from({ length: WEEKS_SHOWN }, (_, week) =>
		Array.from({ length: DAYS_PER_WEEK }, (_, day) =>
			addDays(start, week * DAYS_PER_WEEK + day),
		),
	);
}

function startOfWeek(date: CalendarDate, weekStart: number): CalendarDate {
	const offset = (toUtc(date).getUTCDay() - weekStart + DAYS_PER_WEEK) % 7;
	return addDays(date, -offset);
}

function keyTarget(
	key: string,
	shiftKey: boolean,
	focused: CalendarDate,
	weekStart: number,
): CalendarDate | null {
	switch (key) {
		case "ArrowLeft":
			return addDays(focused, -1);
		case "ArrowRight":
			return addDays(focused, 1);
		case "ArrowUp":
			return addDays(focused, -DAYS_PER_WEEK);
		case "ArrowDown":
			return addDays(focused, DAYS_PER_WEEK);
		case "Home":
			return startOfWeek(focused, weekStart);
		case "End":
			return addDays(startOfWeek(focused, weekStart), DAYS_PER_WEEK - 1);
		case "PageUp":
			return addMonths(focused, shiftKey ? -12 : -1);
		case "PageDown":
			return addMonths(focused, shiftKey ? 12 : 1);
		default:
			return null;
	}
}

type CalendarProps = {
	selected: CalendarDate | null;
	focused: CalendarDate;
	onFocusedChange: (date: CalendarDate) => void;
	onSelect: (date: CalendarDate) => void;
	locale: string | undefined;
	labels: DatePickerLabels;
	focusedDayRef: React.RefObject<HTMLButtonElement | null>;
};

function Calendar({
	selected,
	focused,
	onFocusedChange,
	onSelect,
	locale,
	labels,
	focusedDayRef,
}: CalendarProps) {
	const headingId = useId();
	const weekStart = firstDayOfWeek(locale);
	const weeks = monthGrid(focused, weekStart);
	const now = today();
	const utc = { timeZone: "UTC" } as const;
	const monthFormat = new Intl.DateTimeFormat(locale, {
		...utc,
		month: "long",
		year: "numeric",
	});
	const weekdayShort = new Intl.DateTimeFormat(locale, {
		...utc,
		weekday: "short",
	});
	const weekdayLong = new Intl.DateTimeFormat(locale, {
		...utc,
		weekday: "long",
	});
	const dayLabel = new Intl.DateTimeFormat(locale, {
		...utc,
		dateStyle: "full",
	});
	const dayNumber = new Intl.DateTimeFormat(locale, { ...utc, day: "numeric" });

	const moveFocus = (date: CalendarDate) => {
		flushSync(() => onFocusedChange(date));
		focusedDayRef.current?.focus();
	};

	const onGridKeyDown = (event: React.KeyboardEvent) => {
		const target = keyTarget(event.key, event.shiftKey, focused, weekStart);
		if (!target) return;
		event.preventDefault();
		moveFocus(target);
	};

	return (
		<div className="ds-calendar">
			<div className="ds-calendar__header">
				<Button
					variant="bare"
					size="sm"
					iconOnly
					aria-label={labels.previousMonth}
					onClick={() => onFocusedChange(addMonths(focused, -1))}
				>
					<ChevronLeftIcon aria-hidden="true" />
				</Button>
				<div id={headingId} className="ds-calendar__heading" aria-live="polite">
					{monthFormat.format(toUtc(focused))}
				</div>
				<Button
					variant="bare"
					size="sm"
					iconOnly
					aria-label={labels.nextMonth}
					onClick={() => onFocusedChange(addMonths(focused, 1))}
				>
					<ChevronRightIcon aria-hidden="true" />
				</Button>
			</div>
			<table
				// biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: the WAI-ARIA date picker dialog pattern uses a table with role="grid".
				role="grid"
				className="ds-calendar__grid"
				aria-labelledby={headingId}
				onKeyDown={onGridKeyDown}
			>
				<thead>
					<tr>
						{weeks[0].map((date) => (
							<th
								key={formatIsoDate(date)}
								scope="col"
								abbr={weekdayLong.format(toUtc(date))}
								className="ds-calendar__weekday"
							>
								{weekdayShort.format(toUtc(date))}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{weeks.map((week) => (
						<tr key={formatIsoDate(week[0])}>
							{week.map((date) => {
								const isFocused = sameDay(date, focused);
								const isSelected = sameDay(date, selected);
								return (
									<td
										key={formatIsoDate(date)}
										// biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: a cell of the role="grid" table above.
										role="gridcell"
										aria-selected={isSelected}
									>
										<button
											ref={isFocused ? focusedDayRef : undefined}
											type="button"
											tabIndex={isFocused ? 0 : -1}
											className={cx(
												"ds-calendar__day",
												date.month !== focused.month &&
													"ds-calendar__day--outside",
											)}
											aria-label={dayLabel.format(toUtc(date))}
											aria-current={sameDay(date, now) ? "date" : undefined}
											data-selected={isSelected || undefined}
											data-date={formatIsoDate(date)}
											onClick={() => onSelect(date)}
										>
											{dayNumber.format(toUtc(date))}
										</button>
									</td>
								);
							})}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

/**
 * A text field for a date, or a date and time, with a calendar in a popover.
 * The value is a plain `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm[:ss]` string, with
 * no time zone.
 */
export const DatePicker = React.forwardRef<HTMLInputElement, DatePickerProps>(
	function DatePicker(
		{
			value: valueProp,
			defaultValue,
			onValueChange,
			withTime = false,
			locale,
			labels: labelsProp,
			size = "md",
			invalid,
			className,
			disabled,
			readOnly,
			placeholder,
			...inputProps
		},
		ref,
	) {
		const labels = { ...DEFAULT_LABELS, ...labelsProp };
		const [uncontrolled, setUncontrolled] = useState(defaultValue);
		const value = valueProp !== undefined ? valueProp : uncontrolled;
		const [draft, setDraft] = useState<{
			text: string;
			value: string | undefined;
		} | null>(null);
		if (draft && draft.value !== value) setDraft(null);
		const text = draft ? draft.text : displayText(value);

		const parsed = value ? parseValue(value, withTime) : null;
		const [open, setOpen] = useState(false);
		const [focused, setFocused] = useState<CalendarDate>(
			() => parsed?.date ?? today(),
		);
		const focusedDayRef = useRef<HTMLButtonElement | null>(null);

		const commit = (next: string | undefined) => {
			setUncontrolled(next);
			onValueChange?.(next);
		};

		const onTextChange = (event: React.ChangeEvent<HTMLInputElement>) => {
			const next = valueFromText(event.target.value, withTime);
			setDraft({ text: event.target.value, value: next });
			commit(next);
		};

		const onOpenChange = (nextOpen: boolean) => {
			if (nextOpen) setFocused(parsed?.date ?? today());
			setOpen(nextOpen);
		};

		const onSelect = (date: CalendarDate) => {
			setFocused(date);
			commit(formatValue(date, withTime ? (parsed?.time ?? "00:00") : null));
			if (!withTime) setOpen(false);
		};

		const onTimeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
			const time = event.target.value;
			if (!time) return;
			commit(formatValue(parsed?.date ?? focused, time));
		};

		const locked = disabled || readOnly;

		return (
			<Popover open={open} onOpenChange={onOpenChange}>
				<PopoverAnchor asChild>
					<span
						className={cx(
							"ds-input-wrap",
							"ds-input-wrap--trailing",
							"ds-datepicker",
							className,
						)}
					>
						<Input
							ref={ref}
							type="text"
							inputMode="numeric"
							autoComplete="off"
							size={size}
							invalid={invalid}
							value={text}
							onChange={onTextChange}
							disabled={disabled}
							readOnly={readOnly}
							placeholder={
								placeholder ?? (withTime ? "YYYY-MM-DD hh:mm" : "YYYY-MM-DD")
							}
							{...inputProps}
						/>
						<PopoverTrigger asChild>
							<Button
								variant="bare"
								size={size === "lg" ? "md" : "sm"}
								iconOnly
								className="ds-datepicker__trigger"
								aria-label={labels.trigger}
								disabled={locked}
							>
								<CalendarIcon aria-hidden="true" />
							</Button>
						</PopoverTrigger>
					</span>
				</PopoverAnchor>
				<PopoverContent
					hideArrow
					align="end"
					aria-label={labels.trigger}
					className="ds-datepicker__content"
					onOpenAutoFocus={(event) => {
						event.preventDefault();
						focusedDayRef.current?.focus();
					}}
				>
					<Calendar
						selected={parsed?.date ?? null}
						focused={focused}
						onFocusedChange={setFocused}
						onSelect={onSelect}
						locale={locale}
						labels={labels}
						focusedDayRef={focusedDayRef}
					/>
					{withTime ? (
						<div className="ds-datepicker__footer">
							<label className="ds-datepicker__time">
								<span>{labels.time}</span>
								<input
									type="time"
									className="ds-input ds-input--sm"
									value={parsed?.time ?? ""}
									step={parsed?.time && parsed.time.length > 5 ? 1 : undefined}
									onChange={onTimeChange}
								/>
							</label>
							<PopoverClose asChild>
								<Button size="sm">{labels.done}</Button>
							</PopoverClose>
						</div>
					) : null}
				</PopoverContent>
			</Popover>
		);
	},
);
