import { useEffect } from "react";
import { NowField } from "../../src/components/NowField";
import * as NowFormModule from "../../src/components/NowForm";
import type { AnatomyFixture } from "./types";

const { NowForm } = NowFormModule;

/** Submits once on mount, so the validation message and a field error render. */
function SubmittedForm() {
	useEffect(() => {
		document.querySelector("form")?.requestSubmit();
	}, []);
	return (
		<NowForm
			schema={{
				type: "object",
				required: ["short_description"],
				properties: {
					short_description: { type: "string", title: "Summary" },
					priority: { type: "string", title: "Priority" },
					description: { type: "string", title: "Description" },
				},
			}}
			ui={{
				layout: {
					sections: [
						{
							sysId: "details",
							caption: "details",
							captionDisplay: "Details",
							rows: [
								[{ fields: ["short_description"] }, { fields: ["priority"] }],
								[{ fields: ["description"] }],
							],
						},
					],
				},
			}}
			defaultData={{}}
			messageOptions={{ action: { display: "top" } }}
			actions={{
				submit: { onSubmit: () => {} },
				cancel: { onCancel: () => {} },
			}}
		>
			<NowField name="description" widget="textarea" />
		</NowForm>
	);
}

export default {
	module: NowFormModule,
	render: () => <SubmittedForm />,
} satisfies AnatomyFixture;
