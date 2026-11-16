import { CheckIcon, ChevronDownIcon } from "@radix-ui/react-icons";
import * as RadixSelect from "@radix-ui/react-select";
import React from "react";
import { cx } from "../../lib/cx";
import { useFieldA11y } from "./FieldWrapper";
import type { InputSize } from "./Input";

export const Select = RadixSelect.Root;
export const SelectGroup = RadixSelect.Group;
export const SelectValue = RadixSelect.Value;

/**
 * The closed-state button. Renders a `SelectValue` (the current label) plus the
 * chevron, which this wrapper supplies — don't add your own.
 */
export interface SelectTriggerProps
	extends React.ComponentPropsWithoutRef<typeof RadixSelect.Trigger> {
	/**
	 * Height/padding scale, matching {@link Input}'s.
	 * @default "md"
	 */
	size?: InputSize;
}

export const SelectTrigger = React.forwardRef<
	HTMLButtonElement,
	SelectTriggerProps
>(function SelectTrigger(
	{
		className,
		size = "md",
		children,
		id,
		"aria-describedby": describedBy,
		"aria-invalid": ariaInvalid,
		...rest
	},
	ref,
) {
	const fieldA11y = useFieldA11y();
	return (
		<RadixSelect.Trigger
			ref={ref}
			id={id ?? fieldA11y?.id}
			aria-describedby={describedBy ?? fieldA11y?.describedBy}
			aria-invalid={(ariaInvalid ?? fieldA11y?.invalid) || undefined}
			className={cx(
				"ds-select-trigger",
				`ds-select-trigger--${size}`,
				className,
			)}
			{...rest}
		>
			{children}
			<RadixSelect.Icon className="ds-select-trigger__icon">
				<ChevronDownIcon />
			</RadixSelect.Icon>
		</RadixSelect.Trigger>
	);
});

/**
 * The open listbox, portaled to `<body>`. Defaults `position` to `"popper"` and
 * `sideOffset` to `4`; the viewport scrolls with a plain scrollbar rather than
 * Radix's scroll buttons.
 */
export interface SelectContentProps
	extends React.ComponentPropsWithoutRef<typeof RadixSelect.Content> {}

export const SelectContent = React.forwardRef<
	HTMLDivElement,
	SelectContentProps
>(function SelectContent(
	{ className, children, position = "popper", sideOffset = 4, ...rest },
	ref,
) {
	return (
		<RadixSelect.Portal>
			<RadixSelect.Content
				ref={ref}
				position={position}
				sideOffset={sideOffset}
				className={cx("ds-select-content", className)}
				{...rest}
			>
				{/* No ScrollUp/DownButton — the viewport uses a plain
                        scrollbar (overflow-y: auto in Select.css). */}
				<RadixSelect.Viewport className="ds-select-viewport">
					{children}
				</RadixSelect.Viewport>
			</RadixSelect.Content>
		</RadixSelect.Portal>
	);
});

/**
 * One selectable row. `value` is what the Select reports; `children` is the
 * label shown both in the list and, once chosen, in the trigger.
 */
export interface SelectItemProps
	extends React.ComponentPropsWithoutRef<typeof RadixSelect.Item> {}

export const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(
	function SelectItem({ className, children, ...rest }, ref) {
		return (
			<RadixSelect.Item
				ref={ref}
				className={cx("ds-select-item", className)}
				{...rest}
			>
				<RadixSelect.ItemIndicator className="ds-select-item__indicator">
					<CheckIcon width={12} height={12} />
				</RadixSelect.ItemIndicator>
				<RadixSelect.ItemText>{children}</RadixSelect.ItemText>
			</RadixSelect.Item>
		);
	},
);

/** A non-selectable heading for a `SelectGroup` of items. */
export interface SelectLabelProps
	extends React.ComponentPropsWithoutRef<typeof RadixSelect.Label> {}

export const SelectLabel = React.forwardRef<HTMLDivElement, SelectLabelProps>(
	function SelectLabel({ className, ...rest }, ref) {
		return (
			<RadixSelect.Label
				ref={ref}
				className={cx("ds-select-label", className)}
				{...rest}
			/>
		);
	},
);

export const SelectSeparator = React.forwardRef<
	HTMLDivElement,
	React.ComponentPropsWithoutRef<typeof RadixSelect.Separator>
>(function SelectSeparator({ className, ...rest }, ref) {
	return (
		<RadixSelect.Separator
			ref={ref}
			className={cx("ds-select-separator", className)}
			{...rest}
		/>
	);
});
