import {
	FormMessages,
	NowForm,
	NowFormProvider,
} from "@servicenow/ui-react/NowForm";

export default function Example() {
	return (
		<NowFormProvider>
			{/* A custom header taking the `actionbar` placement, so a save's outcome
			    appears up here. The form's footer bar is hidden below, since it
			    offers `actionbar` too and the messages would render twice. */}
			<header style={{ display: "flex", flexDirection: "column", gap: 8 }}>
				<h2>Incident</h2>
				<FormMessages offers="actionbar" />
			</header>

			<NowForm
				table="incident"
				sysId="a1b2c3"
				actions={{ hideActions: true }}
				messageOptions={{
					// The record's own state reads better up top; a rule's aside floats.
					load: { display: "top" },
					session: { display: "toast" },
					// Names the business rule and its sys_id, so this is an admin surface.
					action: { showDetail: true },
					onMessage: (event) => {
						// The mandatory-field rollup is redundant next to the field errors.
						if (event.operation === "validate") event.preventDefault();
					},
				}}
			/>
		</NowFormProvider>
	);
}
