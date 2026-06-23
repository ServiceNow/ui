/**
 * Standard wrapper around one field. Every widget renders inside this
 * unless it has a reason not to:
 *
 *   <div class="ui-form__field" data-field="name">
 *     <label class="ui-form__label">…</label>
 *     {control}
 *   </div>
 *
 * The field's hint/description is surfaced as a tooltip on the field (label +
 * control) rather than inline subtext, matching the platform form.
 */

import type { UIOptions, WidgetContext } from "@servicenow/core-components";
import {
	hintOf,
	isDisplayMode,
	isEditable,
	labelOf,
} from "@servicenow/core-components";
import type { ReactElement, ReactNode } from "react";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "./Tooltip";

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
	ctx: WidgetContext;
	/** Optional modifier appended as `ui-form__field--{modifier}`. */
	modifier?: string;
	/** Some widgets (boolean, radio) own their own labels — pass `false` to skip. */
	showLabel?: boolean;
	/** Custom <label> element (e.g. radio uses <legend>). */
	labelTag?: "label" | "legend";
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

export function FieldWrapper({
	ctx,
	modifier,
	showLabel = true,
	labelTag = "label",
	children,
}: FieldWrapperProps) {
	const { extraClass, attrs } = extraHtmlAttrs(ctx.ui);
	const wrapperClass = `ui-form__field${modifier ? ` ui-form__field--${modifier}` : ""}${extraClass ? ` ${extraClass}` : ""}`;
	// A read-only / disabled / display-mode field can't be filled in, so the
	// "required" affordance (asterisk + class) would be misleading — drop it.
	const showRequired = !!ctx.required && isEditable(ctx) && !isDisplayMode(ctx);
	const labelClass = `ui-form__label${showRequired ? " ui-form__label--required" : ""}`;
	const label = labelOf(ctx);
	const hint = hintOf(ctx);
	const LabelTag = labelTag;

	const field = (
		<div
			className={wrapperClass}
			data-field={ctx.name}
			{...(attrs as Record<string, string | number | boolean | undefined>)}
		>
			{showLabel && (
				<LabelTag className={labelClass}>
					{label}
					{showRequired && (
						<span
							className="ui-form__required-marker"
							aria-hidden="true"
						>
							{" *"}
						</span>
					)}
				</LabelTag>
			)}
			{children}
		</div>
	);

	return withHintTooltip(hint, field);
}
