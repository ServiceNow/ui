import type { Tester } from "@servicenow/core-components";
import {
	hintOf,
	isDisabled,
	isInvalid,
	isReadOnly,
	labelOf,
} from "@servicenow/core-components";
import { Checkbox } from "../components/unstyled/Checkbox";
import {
	extraHtmlAttrs,
	withHintTooltip,
} from "../components/unstyled/FieldWrapper";
import type { ReactWidget } from "../widget-types";

export const booleanTester: Tester = (schema) =>
	schema?.type === "boolean" ? 5 : false;

export const booleanWidget: ReactWidget = (ctx) => {
	return <BooleanWidget ctx={ctx} />;
};

function BooleanWidget({ ctx }: { ctx: Parameters<ReactWidget>[0] }) {
	const hint = hintOf(ctx);
	const checked = ctx.value === true || ctx.value === "true";
	const readOnly = isReadOnly(ctx);
	const disabled = isDisabled(ctx);
	const showRequired = !!ctx.required && !readOnly && !disabled;
	const { extraClass, attrs } = extraHtmlAttrs(ctx.ui);
	const wrapperClass = `ds-form__field ds-form__field--boolean${extraClass ? ` ${extraClass}` : ""}`;
	// A checkbox has no native read-only state, so we keep it focusable but
	// announce `aria-readonly` and swallow the toggle (the value stays put
	// because it's controlled). `disabled` is reserved for genuinely disabled
	// fields, which are inert and not focusable.
	return withHintTooltip(
		hint,
		<div
			className={wrapperClass}
			data-field={ctx.name}
			{...(attrs as Record<string, string | number | boolean | undefined>)}
		>
			<Checkbox
				name={ctx.name}
				label={labelOf(ctx)}
				checked={checked}
				onCheckedChange={readOnly ? undefined : (c) => ctx.setValue(c === true)}
				required={showRequired || undefined}
				aria-required={showRequired || undefined}
				aria-invalid={isInvalid(ctx) || undefined}
				disabled={disabled || undefined}
				aria-readonly={readOnly || undefined}
				data-readonly={readOnly || undefined}
			/>
		</div>,
	);
}
