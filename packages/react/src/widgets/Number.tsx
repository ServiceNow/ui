import {
	isDisabled,
	isReadOnly,
	losesIntegerPrecision,
	placeholderOf,
	type WidgetContext,
} from "@servicenow/ui-sdk";
import type { JSONSchema7 } from "json-schema";
import { type SyntheticEvent, useRef, useState } from "react";
import { FieldWrapper } from "../components/unstyled/FieldWrapper";
import { Input } from "../components/unstyled/Input";
import type { ReactWidget } from "../widget-types";

function isLongInteger(text: string) {
	return /^-?\d+$/.test(text) && !Number.isSafeInteger(Number(text));
}

function canonicalInteger(text: string) {
	return text.replace(/\.0+$/, "").replace(/^(-?)0+(?=\d)/, "$1");
}

function sameNumber(text: string, value: unknown) {
	const valueText = String(value);
	if (isLongInteger(text) || isLongInteger(valueText)) {
		return canonicalInteger(text) === canonicalInteger(valueText);
	}
	return Number(text) === Number(value);
}

function matchingDisplayValue(
	value: unknown,
	displayValue: string | undefined,
) {
	if (!displayValue || value == null || value === "") return undefined;
	const compact = displayValue.replace(/[\s'’]/g, "");
	const commaGrouped = compact.replaceAll(",", "");
	const dotGrouped = compact.replaceAll(".", "").replace(",", ".");
	const matches = [commaGrouped, dotGrouped].some((text) =>
		sameNumber(text, value),
	);
	return matches ? displayValue : undefined;
}

function useValueOfDisplayValue(value: unknown, displayValue?: string) {
	const [pair, setPair] = useState({ displayValue, value });
	if (pair.displayValue === displayValue) return pair.value;
	setPair({ displayValue, value });
	return value;
}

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
	const lastEdit = useRef<{ text: string; value: unknown } | null>(null);
	// A value set from outside the field replaces the draft for good.
	if (draft && !Object.is(draft.value, v)) {
		setDraft(null);
		lastEdit.current = null;
	}

	const empty = v == null || v === "" || Number.isNaN(v);
	const editText =
		draft && Object.is(draft.value, v) ? draft.text : empty ? "" : String(v);
	const readOnly = isReadOnly(ctx);
	const valueOfDisplayValue = useValueOfDisplayValue(v, ctx.displayValue);
	// A native number input can't show digit grouping.
	const formatted =
		readOnly && Object.is(valueOfDisplayValue, v)
			? matchingDisplayValue(v, ctx.displayValue)
			: undefined;

	const onEdit = (e: SyntheticEvent<HTMLInputElement>) => {
		const input = e.currentTarget;
		const raw = input.value;
		let next: number | string | undefined;
		if (raw === "") {
			// NaN for unreadable text, so validation flags it.
			next = input.validity?.badInput ? Number.NaN : undefined;
		} else if (s.type === "integer" && losesIntegerPrecision(raw)) {
			next = raw;
		} else {
			// Integers too, so validation rejects `1.5` instead of saving 1.
			const n = Number(raw);
			next = Number.isFinite(n) ? n : undefined;
		}
		// Both handlers run for one edit, before `draft` updates.
		const last = lastEdit.current;
		if (last?.text === raw && Object.is(last.value, next)) return;
		lastEdit.current = { text: raw, value: next };
		setDraft(lastEdit.current);
		ctx.setValue(next);
	};

	return (
		<FieldWrapper ctx={ctx}>
			<Input
				type={formatted ? "text" : "number"}
				name={ctx.name}
				value={formatted ?? editText}
				step={step}
				min={typeof s.minimum === "number" ? s.minimum : undefined}
				max={typeof s.maximum === "number" ? s.maximum : undefined}
				// onInput too: typing `-` leaves the value "", so onChange doesn't fire.
				onInput={onEdit}
				onChange={onEdit}
				required={ctx.required || undefined}
				readOnly={readOnly || undefined}
				disabled={isDisabled(ctx) || undefined}
				placeholder={placeholderOf(ctx)}
			/>
		</FieldWrapper>
	);
}

export const numberWidget: ReactWidget = (ctx) => <NumberField ctx={ctx} />;
