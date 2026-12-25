import { useFieldA11y } from "./FieldWrapper";

type GroupAria = {
	"aria-label"?: string;
	"aria-labelledby"?: string;
	"aria-describedby"?: string;
};

export function useGroupFieldA11y(props: GroupAria): GroupAria {
	const fieldA11y = useFieldA11y();
	const hasOwnName =
		props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
	return {
		"aria-labelledby": hasOwnName
			? props["aria-labelledby"]
			: fieldA11y?.labelId,
		"aria-describedby": props["aria-describedby"] ?? fieldA11y?.describedBy,
	};
}
