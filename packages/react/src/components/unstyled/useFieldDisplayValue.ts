import { useState } from "react";

type LabelledValue = { value: unknown; label: string | undefined };

const isSameFieldValue = (a: unknown, b: unknown) => (a ?? "") === (b ?? "");

export function useFieldDisplayValue(
	value: unknown,
	serverLabel: string | undefined,
): [
	displayValue: string | undefined,
	rememberLabel: (next: unknown, label: string | undefined) => void,
] {
	const [serverLabelled, setServerLabelled] = useState<LabelledValue>({
		value,
		label: serverLabel,
	});
	const [picked, setPicked] = useState<LabelledValue | null>(null);
	if (serverLabelled.label !== serverLabel) {
		setServerLabelled({ value, label: serverLabel });
		setPicked(null);
	}

	const labelled =
		picked && isSameFieldValue(picked.value, value) ? picked : serverLabelled;
	const displayValue = isSameFieldValue(labelled.value, value)
		? labelled.label
		: undefined;

	const rememberLabel = (next: unknown, label: string | undefined) => {
		const serverLabelForNext = isSameFieldValue(next, serverLabelled.value)
			? serverLabelled.label
			: undefined;
		setPicked({ value: next, label: label ?? serverLabelForNext });
	};

	return [displayValue, rememberLabel];
}
