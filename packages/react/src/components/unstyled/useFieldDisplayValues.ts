import { useState } from "react";

type LabelledValue = { value: unknown; label: string | undefined };
type LabelledValues = Record<string, LabelledValue | undefined>;

const isSameFieldValue = (a: unknown, b: unknown) => (a ?? "") === (b ?? "");

const labelServerValues = (
	names: string[],
	data: Record<string, unknown>,
	serverLabels: Record<string, string>,
): LabelledValues =>
	Object.fromEntries(
		names.map((name) => [
			name,
			{ value: data[name], label: serverLabels[name] },
		]),
	);

export function useFieldDisplayValues(
	data: Record<string, unknown>,
	serverLabels: Record<string, string>,
	loadedData?: Record<string, unknown>,
) {
	const [serverLabelled, setServerLabelled] = useState<LabelledValues>(() =>
		labelServerValues(Object.keys(serverLabels), data, serverLabels),
	);
	const [picked, setPicked] = useState<LabelledValues>({});
	const [labelledLoad, setLabelledLoad] = useState(loadedData);

	if (loadedData !== labelledLoad) {
		setLabelledLoad(loadedData);
		setServerLabelled(
			labelServerValues(
				Object.keys(serverLabels),
				loadedData ?? data,
				serverLabels,
			),
		);
		setPicked({});
	}

	const relabelled = Object.keys({
		...serverLabelled,
		...serverLabels,
	}).filter((name) => serverLabelled[name]?.label !== serverLabels[name]);
	if (loadedData === labelledLoad && relabelled.length > 0) {
		setServerLabelled((previous) => ({
			...previous,
			...labelServerValues(relabelled, data, serverLabels),
		}));
		setPicked((previous) =>
			Object.fromEntries(
				Object.entries(previous).filter(([name]) => !relabelled.includes(name)),
			),
		);
	}

	const displayValueOf = (name: string): string | undefined => {
		const value = data[name];
		const pick = picked[name];
		const labelled =
			pick && isSameFieldValue(pick.value, value) ? pick : serverLabelled[name];
		return labelled && isSameFieldValue(labelled.value, value)
			? labelled.label
			: undefined;
	};

	const rememberLabel = (
		name: string,
		next: unknown,
		label: string | undefined,
	) => {
		const server = serverLabelled[name];
		const serverLabelForNext =
			server && isSameFieldValue(next, server.value) ? server.label : undefined;
		setPicked((previous) => ({
			...previous,
			[name]: { value: next, label: label ?? serverLabelForNext },
		}));
	};

	return { displayValueOf, rememberLabel };
}
