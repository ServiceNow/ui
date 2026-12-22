/**
 * Standard wrapper around one field. Every widget renders inside this
 * unless it has a reason not to:
 *
 *   <div class="ds-form__field" data-field="name">
 *     <label id="«field id»-label" class="ds-form__label" for="«field id»">…</label>
 *     <span id="«field id»-hint" style="«visually hidden»">«hint»</span>
 *     {control}
 *   </div>
 *
 * The field's hint/description is surfaced as a tooltip on the field (label +
 * control) rather than inline subtext, matching the platform form.
 */

import type { UIOptions, WidgetContext } from "@servicenow/ui-sdk";
import { hintOf, isDisplayMode, isEditable, labelOf } from "@servicenow/ui-sdk";
import {
	type CSSProperties,
	createContext,
	type ReactElement,
	type ReactNode,
	useContext,
} from "react";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "./Tooltip";

/**
 * A field's id/describedby/invalid state, published by `<NowForm>` around
 * each field (and by `Field`) so `Input`/`Textarea`/`Select`/`Typeahead` can
 * wire their own `id`/`aria-describedby`/`aria-invalid` without every widget
 * author threading `ctx.errors` through by hand. `FieldWrapper` and `Field` add
 * `labelId`, which `RadioGroup` and `ToggleGroup` read for `aria-labelledby`.
 * An explicit prop on the control always wins over what this reports.
 */
export type FieldA11y = {
	/** Target of the field's `<label htmlFor>`, and the control's own `id`. */
	id: string;
	/** `id` of the field's hint text, when it has one — always in the DOM (not just while the tooltip is open) so it stays describable. */
	hintId: string | undefined;
	/** Space-separated ids of the hint/error text describing this field. Feed straight to `aria-describedby`. */
	describedBy: string | undefined;
	/** Whether this field currently has validation errors. */
	invalid: boolean;
	/** `id` of the field's visible label, for a group or composite control's `aria-labelledby`. */
	labelId?: string;
};

export const FieldA11yContext = createContext<FieldA11y | null>(null);

/**
 * The nearest `<NowForm>` field's a11y wiring, or `null` outside one (a
 * standalone render — tests, a widget used without `<NowForm>`).
 */
export function useFieldA11y(): FieldA11y | null {
	return useContext(FieldA11yContext);
}

/**
 * Wrap a field element so its hint/description shows as a tooltip on hover
 * (over the label + control) instead of as inline subtext. Returns the
 * element unchanged when there's no hint. Shared by FieldWrapper and the
 * widgets that render their own wrapper (Boolean, Radio).
 */
export function withHintTooltip(
	hint: ReactNode,
	element: ReactElement,
): ReactElement {
	if (!hint) return element;
	return (
		<TooltipProvider delayDuration={300} disableHoverableContent>
			<Tooltip>
				<TooltipTrigger asChild>{element}</TooltipTrigger>
				<TooltipContent>{hint}</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
}

export type FieldWrapperProps = {
	/** Supplies the label, hint and required state. */
	ctx: WidgetContext;
	/** Adds the class `ds-form__field--{modifier}`. */
	modifier?: string;
	/**
	 * Omit the label. Pass this when the widget renders its own label.
	 */
	hideLabel?: boolean;
	/**
	 * `"legend"` renders a `<fieldset>` wrapper with a `<legend>`, for a group of controls.
	 * @default "label"
	 */
	labelTag?: "label" | "legend";
	/** The field's control. */
	children: ReactNode;
};

export function extraHtmlAttrs(ui: UIOptions | undefined): {
	extraClass: string | undefined;
	attrs: Record<string, unknown>;
} {
	if (!ui) return { extraClass: undefined, attrs: {} };
	let extraClass: string | undefined;
	const attrs: Record<string, unknown> = {};
	for (const [key, val] of Object.entries(ui)) {
		if (key.startsWith("ui:")) continue;
		if (key === "class" || key === "className") extraClass = val as string;
		else attrs[key] = val;
	}
	return { extraClass, attrs };
}

/**
 * Standard "visually hidden, still in the accessibility tree" recipe. Inline
 * rather than a class: this file ships no stylesheet, and the `/unstyled`
 * entry point must render correctly with zero CSS loaded.
 */
const VISUALLY_HIDDEN: CSSProperties = {
	position: "absolute",
	width: 1,
	height: 1,
	padding: 0,
	margin: -1,
	overflow: "hidden",
	clip: "rect(0, 0, 0, 0)",
	whiteSpace: "nowrap",
	border: 0,
};

export function FieldWrapper({
	ctx,
	modifier,
	hideLabel = false,
	labelTag = "label",
	children,
}: FieldWrapperProps) {
	const a11y = useFieldA11y();
	const { extraClass, attrs } = extraHtmlAttrs(ctx.ui);
	const wrapperClass = `ds-form__field${modifier ? ` ds-form__field--${modifier}` : ""}${extraClass ? ` ${extraClass}` : ""}`;
	// A read-only / disabled / display-mode field can't be filled in, so the
	// "required" affordance (asterisk + class) would be misleading — drop it.
	const showRequired = !!ctx.required && isEditable(ctx) && !isDisplayMode(ctx);
	const labelClass = `ds-form__label${showRequired ? " ds-form__label--required" : ""}`;
	const label = labelOf(ctx);
	const hint = hintOf(ctx);
	const LabelTag = labelTag;
	const WrapperTag = labelTag === "legend" ? "fieldset" : "div";
	const labelFor = labelTag === "label" ? a11y?.id : undefined;
	const labelId = a11y && !hideLabel ? `${a11y.id}-label` : undefined;

	const field = (
		<WrapperTag
			className={wrapperClass}
			data-field={ctx.name}
			{...(attrs as Record<string, string | number | boolean | undefined>)}
		>
			{!hideLabel && (
				<LabelTag id={labelId} className={labelClass} htmlFor={labelFor}>
					{label}
					{showRequired && (
						<span className="ds-form__required-marker" aria-hidden="true">
							{" *"}
						</span>
					)}
				</LabelTag>
			)}
			{/* Kept in the DOM (not just while the tooltip below is open) so
			    `aria-describedby` on the control can reliably describe it. Inline,
			    not a CSS class — this file has no stylesheet of its own, and the
			    `/unstyled` entry point must render correctly with zero CSS loaded. */}
			{hint && a11y?.hintId && (
				<span id={a11y.hintId} style={VISUALLY_HIDDEN}>
					{hint}
				</span>
			)}
			{a11y ? (
				<FieldA11yContext.Provider value={{ ...a11y, labelId }}>
					{children}
				</FieldA11yContext.Provider>
			) : (
				children
			)}
		</WrapperTag>
	);

	return withHintTooltip(hint, field);
}
