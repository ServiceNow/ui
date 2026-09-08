import {
	NowForm,
	NowFormActions,
	NowFormProvider,
} from "@servicenow/react-components/NowForm";

export default function Example() {
	return (
		// The provider scopes the region. The form publishes its live actions into
		// it; the bar in the header renders them and shares their run state, so
		// pressing Save up there disables the rest and shows the same errors.
		<NowFormProvider>
			<header
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					padding: 12,
				}}
			>
				<h2 style={{ margin: 0 }}>INC0010023</h2>
				<NowFormActions />
			</header>

			{/* `hideActions` drops the footer bar; the actions still publish. */}
			<NowForm
				table="incident"
				sysId="a9e9c33d"
				actions={{ hideActions: true }}
			/>
		</NowFormProvider>
	);
}
