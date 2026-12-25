import { useCallback, useState } from "react";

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

const withoutNames = (values: LabelledValues, names: string[]) =>
	Object.fromEntries(
		Object.entries(values).filter(([name]) => !names.includes(name)),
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

	const changedByServer = (name: string) => {
		const server = serverLabelled[name];
		if (server?.label !== serverLabels[name]) return true;
		return (
			!isSameFieldValue(data[name], server?.value) &&
			!isSameFieldValue(data[name], picked[name]?.value)
		);
	};
	const rebased = Object.keys({
		...serverLabelled,
		...serverLabels,
	}).filter(changedByServer);
	if (loadedData === labelledLoad && rebased.length > 0) {
		setServerLabelled((previous) => ({
			...previous,
			...labelServerValues(rebased, data, serverLabels),
		}));
		setPicked((previous) => withoutNames(previous, rebased));
	}

	const displayValueOf = (name: string): string | undefined => {
		const value = data[name];
		const server = serverLabelled[name];
		const serverLabel =
			server && isSameFieldValue(server.value, value)
				? server.label
				: undefined;
		const pick = picked[name];
		return pick && isSameFieldValue(pick.value, value)
			? (pick.label ?? serverLabel)
			: serverLabel;
	};

	const rememberLabel = useCallback(
		(name: string, next: unknown, label: string | undefined) =>
			setPicked((previous) => ({
				...previous,
				[name]: { value: next, label },
			})),
		[],
	);

	return { displayValueOf, rememberLabel };
}
