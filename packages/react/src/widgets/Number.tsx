import {
	isDisabled,
	isReadOnly,
	placeholderOf,
	type WidgetContext,
} from "@servicenow/ui-sdk";
import type { JSONSchema7 } from "json-schema";
import { useState } from "react";
import { FieldWrapper } from "../components/unstyled/FieldWrapper";
import { Input } from "../components/unstyled/Input";
import type { ReactWidget } from "../widget-types";

/** Keeps the typed text, so `1.0` isn't rewritten to `1` mid-typing. */
function NumberField({ ctx }: { ctx: WidgetContext }) {
	const s = ctx.schema as JSONSchema7;
	const step =
		typeof s.multipleOf === "number"
			? String(s.multipleOf)
			: s.type === "integer"
				? "1"
				: "any";
	const v = ctx.value;
	const [draft, setDraft] = useState<{ text: string; value: unknown } | null>(
		null,
	);
	// A value set from outside the field replaces the draft for good.
	if (draft && !Object.is(draft.value, v)) setDraft(null);

	const empty =
		v == null || v === "" || (typeof v === "number" && Number.isNaN(v));
	const displayValue =
		draft && Object.is(draft.value, v) ? draft.text : empty ? "" : String(v);

	return (
		<FieldWrapper ctx={ctx}>
			<Input
				type="number"
				name={ctx.name}
				value={displayValue}
				step={step}
				min={typeof s.minimum === "number" ? s.minimum : undefined}
				max={typeof s.maximum === "number" ? s.maximum : undefined}
				onChange={(e) => {
					const raw = e.target.value;
					let next: number | undefined;
					if (raw === "") {
						// NaN for unreadable text, so validation flags it.
						next = e.target.validity?.badInput ? Number.NaN : undefined;
					} else {
						const n =
							s.type === "integer"
								? Number.parseInt(raw, 10)
								: Number.parseFloat(raw);
						next = Number.isFinite(n) ? n : undefined;
					}
					setDraft({ text: raw, value: next });
					ctx.setValue(next);
				}}
				required={ctx.required || undefined}
				readOnly={isReadOnly(ctx) || undefined}
				disabled={isDisabled(ctx) || undefined}
				placeholder={placeholderOf(ctx)}
			/>
		</FieldWrapper>
	);
}

export const numberWidget: ReactWidget = (ctx) => <NumberField ctx={ctx} />;
