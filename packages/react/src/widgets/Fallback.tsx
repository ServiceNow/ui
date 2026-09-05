import { FieldWrapper } from "../components/unstyled/FieldWrapper";
import type { ReactWidget } from "../widget-types";

export const fallbackWidget: ReactWidget = (ctx) => {
	const v = ctx.displayValue ?? ctx.value;
	const display = v == null || v === "" ? "—" : String(v);
	return (
		<FieldWrapper ctx={ctx} modifier="fallback">
			<div className="ds-form__fallback">{display}</div>
		</FieldWrapper>
	);
};
