import * as RadixRadio from "@radix-ui/react-radio-group";
import React from "react";
import { cx } from "../../lib/cx";

/**
 * The group wrapper. Owns the selected `value` and the arrow-key roving
 * focus shared by its {@link RadioGroupItem} children. Defaults `orientation` to
 * `"vertical"`, which also drives the stacked vs. inline layout.
 */
export interface RadioGroupProps
	extends React.ComponentPropsWithoutRef<typeof RadixRadio.Root> {}

const ARROW_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

// Private. Lets a `RadioGroupItem` tell its group that its own `onFocus`
// canceled the focus.
const FocusCanceledContext =
	React.createContext<React.RefObject<EventTarget | null> | null>(null);

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
	function RadioGroup(
		{ className, orientation = "vertical", onKeyDown, ...rest },
		ref,
	) {
		// The radio that just got focus, if its own `onFocus` canceled it with
		// `preventDefault()`. Radix skips its arrow-key selection then, so the
		// fallback below must too. The item records it (see `RadioGroupItem`)
		// because an `onFocus` that also calls `stopPropagation()` never reaches
		// this group.
		const focusCanceled = React.useRef<EventTarget | null>(null);
		return (
			<FocusCanceledContext.Provider value={focusCanceled}>
				<RadixRadio.Root
					ref={ref}
					orientation={orientation}
					onKeyDown={(e) => {
						onKeyDown?.(e);
						if (!ARROW_KEYS.includes(e.key)) return;
						// Forget a cancellation from an earlier press. The item that gets
						// focus for this press records it again if it cancels.
						focusCanceled.current = null;
						// Radix checks an item on focus only while an arrow key is held (a
						// flag set on keydown, cleared on keyup), but RovingFocus moves focus
						// in a setTimeout. A quick keydown/keyup (automation, some assistive
						// tech, on-screen keyboards) clears the flag first, so the item gets
						// focus without being checked. Radix 1.4.0 and 1.5.4 have the same code.
						//
						// This timer is queued after Radix's, so it runs once focus has
						// moved. It clicks the focused radio unless a click already landed on
						// it during this key press. Recording clicks, rather than reading
						// `aria-checked`, matters for a controlled value the parent delays or
						// rejects: the radio stays unchecked after Radix's click, and we
						// would otherwise click again and fire `onValueChange` twice.
						const from = e.target;
						const group = e.currentTarget;
						const clicked = new Set<EventTarget | null>();
						const recordClick = (event: MouseEvent) =>
							clicked.add(event.target);
						group.addEventListener("click", recordClick, true);
						setTimeout(() => {
							group.removeEventListener("click", recordClick, true);
							const doc = group.ownerDocument;
							const to = doc.activeElement;
							// Use the group's own window: a radio rendered into an iframe is
							// not an instance of this window's `HTMLElement`.
							const ElementCtor = doc.defaultView?.HTMLElement ?? HTMLElement;
							if (
								to instanceof ElementCtor &&
								to !== from &&
								to.getAttribute("role") === "radio" &&
								group.contains(to) &&
								!clicked.has(to) &&
								focusCanceled.current !== to
							) {
								to.click();
							}
						});
					}}
					className={cx(
						"ds-radio-group",
						orientation === "horizontal" && "ds-radio-group--horizontal",
						className,
					)}
					{...rest}
				/>
			</FocusCanceledContext.Provider>
		);
	},
);

export interface RadioGroupItemProps
	extends React.ComponentPropsWithoutRef<typeof RadixRadio.Item> {
	/**
	 * Text rendered in a `<label>` wired to the radio, so clicking it selects.
	 * Omit to render the bare radio and supply your own label.
	 */
	label?: React.ReactNode;
}

export const RadioGroupItem = React.forwardRef<
	HTMLButtonElement,
	RadioGroupItemProps
>(function RadioGroupItem({ className, label, id, onFocus, ...rest }, ref) {
	const focusCanceled = React.useContext(FocusCanceledContext);
	const generatedId = React.useId();
	const radioId = id ?? generatedId;

	const control = (
		<RadixRadio.Item
			ref={ref}
			id={radioId}
			className={cx("ds-radio", className)}
			onFocus={(e) => {
				onFocus?.(e);
				// Radix composes this as the caller's handler and skips its own
				// arrow-key click when it canceled. Record that here, at the source:
				// a `stopPropagation()` would keep it from reaching the group.
				if (e.defaultPrevented && focusCanceled) {
					focusCanceled.current = e.currentTarget;
				}
			}}
			{...rest}
		>
			<RadixRadio.Indicator className="ds-radio__indicator" />
		</RadixRadio.Item>
	);

	if (label === undefined) return control;

	return (
		<label
			className="ds-radio-row"
			htmlFor={radioId}
			data-disabled={rest.disabled || undefined}
		>
			{control}
			<span>{label}</span>
		</label>
	);
});
