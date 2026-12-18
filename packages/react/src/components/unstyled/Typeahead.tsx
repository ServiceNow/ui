import { DismissableLayer } from "@radix-ui/react-dismissable-layer";
import {
	CheckIcon,
	Cross2Icon,
	MagnifyingGlassIcon,
} from "@radix-ui/react-icons";
import React from "react";
import { createPortal } from "react-dom";
import { cx } from "../../lib/cx";
import { useFieldA11y } from "./FieldWrapper";
import type { InputSize } from "./Input";

/**
 * Typeahead: a single-select combobox. A text input surfaces an asynchronous
 * list of options as the user types, with keyboard navigation.
 *
 * It owns the interaction state (open / highlighted option / whether the user
 * has started typing) and the display swap between the current selection's
 * label and the live search text. Data is the caller's job: feed `options`
 * (plus `loading` / `error`) and react to `onSearch` to fetch them.
 *
 * Built from the design-system primitives: `ds-input` for the field, and a
 * popover surface + rows that mirror the Select component (so the two pickers
 * look identical), rather than Radix Popover, whose focus-trapping fights the
 * combobox model (focus must stay in the input while the list is open). The
 * panel is a Radix `DismissableLayer`, so inside a modal `Dialog` it stays
 * clickable and Escape closes only the list, not the dialog.
 */

export interface TypeaheadOption {
	/** Stored value (e.g. a record sys_id). */
	value: string;
	/** Display label. */
	label: string;
}

export interface TypeaheadProps<T extends TypeaheadOption = TypeaheadOption> {
	/**
	 * Current selection's display label, shown when the user isn't typing.
	 * @default ""
	 */
	valueLabel?: string;
	/** Value of the selected option. Its row gets a check icon (visual only). */
	selectedValue?: string;
	/** Options to show. Map your data to `{ value, label }` (extra fields OK). */
	options: T[];
	/**
	 * Called synchronously on every input change with the raw text, and with
	 * `""` when the clear button is used. No debounce or minimum length: you
	 * debounce and drop stale responses.
	 */
	onSearch: (query: string) => void;
	/** Called when an option is chosen (click or `Enter`). The panel then closes. */
	onSelect: (option: T) => void;
	/** Called when the clear button is clicked. Omit to hide the clear button. */
	onClear?: () => void;
	/**
	 * A fetch is in flight. The panel shows a "Searching…" row and hides `options` and `error`.
	 * @default false
	 */
	loading?: boolean;
	/**
	 * Message from a failed fetch, shown in place of `options`. `loading` takes priority.
	 * @default null
	 */
	error?: string | null;
	/**
	 * Placeholder for the search input.
	 * @default "Search…"
	 */
	placeholder?: string;
	/** Disable the input and hide the clear button. */
	disabled?: boolean;
	/** Mark the field as required (`aria-required`). */
	required?: boolean;
	/**
	 * Mark the field as failing validation (`aria-invalid`). Inside a
	 * `<NowForm>` field this defaults to whether that field has errors.
	 */
	invalid?: boolean;
	/**
	 * Shown while the query is empty.
	 * @default "Type to search…"
	 */
	promptMessage?: React.ReactNode;
	/**
	 * Shown when a non-empty query yields no options.
	 * @default "No matches"
	 */
	emptyMessage?: React.ReactNode;
	/** Custom option row content. Defaults to `option.label`. */
	renderOption?: (option: T) => React.ReactNode;
	/**
	 * Max option rows shown before the list scrolls. The cap uses the measured
	 * height of the first option row.
	 * @default 10
	 */
	maxVisibleOptions?: number;
	/**
	 * `id` of the input. Inside a `<NowForm>` field this defaults to that
	 * field's id (so its `<label>` points here); otherwise a generated one.
	 */
	id?: string;
	/** `name` of the text input. Its value is the displayed label, not `selectedValue`. */
	name?: string;
	/**
	 * Height/padding scale, matching {@link Input}'s.
	 * @default "md"
	 */
	size?: InputSize;
	/** Extra class on the field root. */
	className?: string;
	/** Accessible name for the input, when no visible `<label>` points at it. */
	"aria-label"?: string;
	/** `id`(s) of the text describing the input (hint, error, etc.). */
	"aria-describedby"?: string;
}

export function Typeahead<T extends TypeaheadOption = TypeaheadOption>({
	valueLabel = "",
	selectedValue,
	options,
	onSearch,
	onSelect,
	onClear,
	loading = false,
	error = null,
	placeholder,
	disabled,
	required,
	invalid,
	promptMessage = "Type to search…",
	emptyMessage = "No matches",
	renderOption,
	maxVisibleOptions = 10,
	id,
	name,
	size = "md",
	className,
	"aria-label": ariaLabel,
	"aria-describedby": describedByProp,
}: TypeaheadProps<T>) {
	const [open, setOpen] = React.useState(false);
	// `dirty` = the user has typed since focusing, so show `search` instead of
	// the selection's label.
	const [dirty, setDirty] = React.useState(false);
	const [search, setSearch] = React.useState("");
	const [activeValue, setActiveValue] = React.useState<string | null>(null);
	const active = options.findIndex((o) => o.value === activeValue);

	const rootRef = React.useRef<HTMLDivElement>(null);
	const controlRef = React.useRef<HTMLDivElement>(null);
	const inputRef = React.useRef<HTMLInputElement>(null);
	const panelRef = React.useRef<HTMLDivElement>(null);
	const listRef = React.useRef<HTMLDivElement>(null);
	const reactId = React.useId();
	const fieldA11y = useFieldA11y();
	const baseId = id ?? fieldA11y?.id ?? `ds-typeahead-${reactId}`;
	const resolvedInvalid = invalid ?? fieldA11y?.invalid ?? false;
	const resolvedDescribedBy = describedByProp ?? fieldA11y?.describedBy;
	const listId = `${baseId}-list`;
	const optionId = React.useCallback(
		(i: number) => `${baseId}-opt-${i}`,
		[baseId],
	);

	// The panel is portaled to <body> so it can't be clipped or stacked under
	// form containers; we position it ourselves from measured geometry.
	// Position is collision-aware: flips above when the panel's natural height
	// doesn't fit below, clamps horizontally, and caps its height to the
	// available space (the list then scrolls) so it never spills off-screen.
	// All values come from getBoundingClientRect + the document's client box —
	// no magic offsets.
	const [anchor, setAnchor] = React.useState<{
		left: number;
		width: number;
		maxHeight: number;
		top?: number;
		bottom?: number;
	} | null>(null);

	const measure = React.useCallback(() => {
		const control = controlRef.current;
		const panel = panelRef.current;
		const list = listRef.current;
		if (!control || !panel || !list) return;

		const controlRect = control.getBoundingClientRect();
		const panelRect = panel.getBoundingClientRect();
		const listRect = list.getBoundingClientRect();
		// The layout viewport `position: fixed` is relative to. `window.inner*`
		// is correct in both standards and quirks mode, unlike
		// `documentElement.client*` (which reports content size in quirks mode).
		const viewportWidth = window.innerWidth;
		const viewportHeight = window.innerHeight;

		// Panel chrome = its rendered height minus the (possibly capped) list
		// height (its padding/border).
		const chrome = panelRect.height - listRect.height;

		// Cap the list to `maxVisibleOptions` rows before scrolling. Measure a
		// real option row rather than assuming its height; with no options
		// (a status message) there's nothing to cap.
		const firstOption = list.querySelector<HTMLElement>(
			".ds-typeahead__option",
		);
		const rowCap = firstOption
			? firstOption.getBoundingClientRect().height * maxVisibleOptions
			: Infinity;
		const desiredListHeight = Math.min(list.scrollHeight, rowCap);

		const spaceBelow = viewportHeight - controlRect.bottom;
		const spaceAbove = controlRect.top;
		const placeBelow =
			desiredListHeight + chrome <= spaceBelow || spaceBelow >= spaceAbove;
		const available = placeBelow ? spaceBelow : spaceAbove;

		const left = Math.max(
			0,
			Math.min(controlRect.left, viewportWidth - controlRect.width),
		);
		setAnchor({
			left,
			width: controlRect.width,
			// Smaller of the row cap and the room available (so it never spills
			// off-screen); the list scrolls past whichever bound it hits.
			maxHeight: Math.max(0, Math.min(rowCap, available - chrome)),
			...(placeBelow
				? { top: controlRect.bottom }
				: { bottom: viewportHeight - controlRect.top }),
		});
	}, [maxVisibleOptions]);

	React.useLayoutEffect(() => {
		if (!open) {
			setAnchor(null);
			return;
		}
		measure();
		const observer = new ResizeObserver(measure);
		if (listRef.current) observer.observe(listRef.current);
		window.addEventListener("scroll", measure, true);
		window.addEventListener("resize", measure);
		return () => {
			observer.disconnect();
			window.removeEventListener("scroll", measure, true);
			window.removeEventListener("resize", measure);
		};
	}, [open, measure]);

	// Lock background scroll while open, matching Radix Select. Compensate for
	// the removed scrollbar so the page doesn't shift. `scrollingElement`
	// works in both standards and quirks mode.
	React.useEffect(() => {
		if (!open) return;
		const { body } = document;
		const prevOverflow = body.style.overflow;
		const prevPaddingRight = body.style.paddingRight;
		const scrollbarWidth =
			window.innerWidth -
			(document.scrollingElement?.clientWidth ?? window.innerWidth);
		body.style.overflow = "hidden";
		if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;
		return () => {
			body.style.overflow = prevOverflow;
			body.style.paddingRight = prevPaddingRight;
		};
	}, [open]);

	// Keep the highlighted row in view.
	React.useEffect(() => {
		if (!open || active < 0) return;
		listRef.current
			?.querySelector(`#${CSS.escape(optionId(active))}`)
			?.scrollIntoView({
				block: "nearest",
			});
	}, [open, active, optionId]);

	const inputValue = dirty ? search : valueLabel;

	const runSearch = (next: string) => {
		setDirty(true);
		setSearch(next);
		setOpen(true);
		onSearch(next);
	};

	const abandonSearch = (e: React.FocusEvent<HTMLDivElement>) => {
		const next = e.relatedTarget;
		const staysInside =
			next instanceof Node &&
			(rootRef.current?.contains(next) || panelRef.current?.contains(next));
		if (staysInside || !document.hasFocus()) return;
		const hadTypedText = dirty && search !== "";
		setDirty(false);
		setSearch("");
		setOpen(false);
		if (hadTypedText) onSearch("");
	};

	const choose = (option: T) => {
		onSelect(option);
		setOpen(false);
		setDirty(false);
		setSearch("");
		setActiveValue(null);
	};

	const clear = () => {
		onClear?.();
		setDirty(false);
		setSearch("");
		onSearch("");
		inputRef.current?.focus();
		setOpen(false);
	};

	const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		switch (e.key) {
			case "ArrowDown":
				e.preventDefault();
				if (!open) setOpen(true);
				setActiveValue(
					options[Math.min(active + 1, options.length - 1)]?.value ?? null,
				);
				break;
			case "ArrowUp":
				e.preventDefault();
				setActiveValue(options[Math.max(active - 1, 0)]?.value ?? null);
				break;
			case "Enter":
				if (open && active >= 0 && options[active]) {
					e.preventDefault();
					choose(options[active]);
				}
				break;
			case "Escape":
				if (open) {
					e.preventDefault();
					setOpen(false);
				}
				break;
			default:
				break;
		}
	};

	const showClear =
		Boolean(onClear) &&
		!disabled &&
		(dirty ? search !== "" : valueLabel !== "");

	// The popover reuses the Select's classes + structure (content → viewport →
	// item divs, no <li>) so the two pickers render identically.
	// `ds-typeahead__*` classes are kept alongside only for positioning/scroll
	// hooks and measurement.
	let panelBody: React.ReactNode;
	if (loading) {
		panelBody = <div className="ds-typeahead__status">Searching…</div>;
	} else if (error) {
		panelBody = (
			<div className="ds-typeahead__status ds-typeahead__status--error">
				{error}
			</div>
		);
	} else if (options.length > 0) {
		panelBody = options.map((option, i) => (
			<div
				key={option.value}
				id={optionId(i)}
				role="option"
				aria-selected={i === active}
				className={cx("ds-select-item", "ds-typeahead__option")}
				data-highlighted={i === active || undefined}
				// Select before the input's blur so focus churn can't cancel it.
				onMouseDown={(e) => {
					e.preventDefault();
					choose(option);
				}}
				onMouseEnter={() => setActiveValue(option.value)}
			>
				<span className="ds-select-item__indicator">
					{option.value === selectedValue ? (
						<CheckIcon width={12} height={12} />
					) : null}
				</span>
				{renderOption ? renderOption(option) : option.label}
			</div>
		));
	} else {
		panelBody = (
			<div className="ds-typeahead__status">
				{search.trim() === "" ? promptMessage : emptyMessage}
			</div>
		);
	}

	return (
		<div
			className={cx("ds-typeahead", className)}
			ref={rootRef}
			onBlur={abandonSearch}
		>
			<div className="ds-typeahead__control" ref={controlRef}>
				<MagnifyingGlassIcon
					className="ds-typeahead__search-icon"
					aria-hidden
				/>
				<input
					ref={inputRef}
					id={baseId}
					name={name}
					type="text"
					className={cx(
						"ds-input",
						`ds-input--${size}`,
						"ds-typeahead__input",
						showClear && "ds-typeahead__input--clearable",
					)}
					role="combobox"
					aria-expanded={open}
					aria-controls={listId}
					aria-autocomplete="list"
					aria-activedescendant={
						open && active >= 0 ? optionId(active) : undefined
					}
					aria-label={ariaLabel}
					aria-describedby={resolvedDescribedBy}
					aria-required={required || undefined}
					aria-invalid={resolvedInvalid || undefined}
					autoComplete="off"
					disabled={disabled}
					placeholder={placeholder ?? "Search…"}
					value={inputValue}
					onChange={(e) => runSearch(e.target.value)}
					onFocus={(e) => {
						setOpen(true);
						// Select the shown label so the first keystroke replaces it
						// (starts a fresh search) rather than appending to it.
						e.currentTarget.select();
					}}
					onKeyDown={onKeyDown}
				/>
				{showClear && (
					<button
						type="button"
						className="ds-typeahead__clear"
						aria-label="Clear"
						// Avoid blurring the input before the click handler runs.
						onMouseDown={(e) => e.preventDefault()}
						onClick={clear}
					>
						<Cross2Icon />
					</button>
				)}
			</div>

			{open &&
				typeof document !== "undefined" &&
				createPortal(
					<DismissableLayer
						ref={panelRef}
						className={cx("ds-select-content", "ds-typeahead__panel")}
						// Joins Radix's layer stack: Escape and outside clicks dismiss
						// only this, the topmost layer, and the layer gets
						// `pointer-events: auto` when a modal Dialog disables them on
						// <body>. The field root (input, clear button) isn't outside.
						onDismiss={() => setOpen(false)}
						onPointerDownOutside={(e) => {
							if (rootRef.current?.contains(e.target as Node))
								e.preventDefault();
						}}
						// Focus stays in the input while the list is open.
						onFocusOutside={(e) => e.preventDefault()}
						onMouseDown={(e) => e.preventDefault()}
						style={
							anchor
								? {
										position: "fixed",
										top: anchor.top,
										bottom: anchor.bottom,
										left: anchor.left,
										width: anchor.width,
									}
								: // First pass: rendered (so it can be measured) but hidden
									// and unconstrained until `measure` sets the real anchor.
									{ position: "fixed", top: 0, left: 0, visibility: "hidden" }
						}
					>
						<div
							ref={listRef}
							id={listId}
							role="listbox"
							className={cx("ds-select-viewport", "ds-typeahead__list")}
							style={{ maxHeight: anchor?.maxHeight }}
						>
							{panelBody}
						</div>
					</DismissableLayer>,
					document.body,
				)}
		</div>
	);
}
