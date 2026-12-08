import { useEffect } from "react";
import * as NowFormModule from "../../src/components/NowForm";
import type { AnatomyFixture } from "./types";

const { NowForm } = NowFormModule;

/** Submits once on mount, so the required marker and the field error render. */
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
				},
			}}
			defaultData={{}}
			actions={{ submit: { onSubmit: () => {} } }}
		/>
	);
}

export default {
	module: NowFormModule,
	render: () => <SubmittedForm />,
} satisfies AnatomyFixture;
