import { Button } from "@servicenow/react-components/Button";
import { useGlideActions } from "@servicenow/react-components/hooks/useGlideActions";
import { formActionStyleToVariant } from "@servicenow/react-components/NowForm";

export default function Example({
	sysId,
	encodedRecord,
}: {
	sysId: string;
	/** From the loaded form layout's `meta.encodedRecord`. */
	encodedRecord: string;
}) {
	// The platform's condition- and ACL-filtered action set for this record.
	// Passing `encodedRecord` re-evaluates conditions against unsaved edits, so
	// the buttons change as the user types.
	const { actions, loading, error } = useGlideActions("incident", sysId, {
		encodedRecord,
	});

	if (error) return <p role="alert">{error}</p>;

	return (
		<div style={{ display: "flex", gap: 8 }} aria-busy={loading}>
			{actions?.buttons.map((action) => (
				<Button
					key={action.id}
					title={action.hint}
					variant={formActionStyleToVariant(action.formStyle)}
					onClick={() => console.log("run", action.actionName)}
				>
					{action.name}
				</Button>
			))}
		</div>
	);
}
