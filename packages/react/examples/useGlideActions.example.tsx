import { Button } from "@servicenow/ui-react/Button";
import { useGlideActions } from "@servicenow/ui-react/hooks/useGlideActions";
import { formActionStyleToVariant } from "@servicenow/ui-react/NowForm";

export default function Example({
	sysId,
	encodedRecord,
}: {
	sysId: string;
	encodedRecord: string;
}) {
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
