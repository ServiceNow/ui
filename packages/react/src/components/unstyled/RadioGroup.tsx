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

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
	function RadioGroup(
		{ className, orientation = "vertical", onKeyDown, onFocus, ...rest },
		ref,
	) {
		// The radio that just got focus, if its own `onFocus` canceled it with
		// `preventDefault()`. Radix skips its arrow-key selection then, so the
		// fallback below must too.
		const focusCanceled = React.useRef<EventTarget | null>(null);
		return (
			<RadixRadio.Root
				ref={ref}
				orientation={orientation}
				onFocus={(e) => {
					// Runs after the item's handler and before the caller's group-level
					// one, so `defaultPrevented` here can only come from the item.
					focusCanceled.current = e.defaultPrevented ? e.target : null;
					onFocus?.(e);
				}}
				onKeyDown={(e) => {
					onKeyDown?.(e);
					if (!ARROW_KEYS.includes(e.key)) return;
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
					const recordClick = (event: MouseEvent) => clicked.add(event.target);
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
>(function RadioGroupItem({ className, label, id, ...rest }, ref) {
	const generatedId = React.useId();
	const radioId = id ?? generatedId;

	const control = (
		<RadixRadio.Item
			ref={ref}
			id={radioId}
			className={cx("ds-radio", className)}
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
