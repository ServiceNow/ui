import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NowSchemaField } from "./NowSchemaField";

describe("NowSchemaField", () => {
	it("renders nothing", () => {
		const { container } = render(<NowSchemaField name="username" />);
		expect(container).toBeEmptyDOMElement();
	});

	it("renders nothing with all props set", () => {
		const { container } = render(
			<NowSchemaField
				name="email"
				label="Email"
				description="Your email address"
				placeholder="user@example.com"
				readOnly
				disabled
				rows={5}
				widget="textarea"
				uiOptions={{ "ui:help": "help text" }}
				render={() => <div>custom</div>}
			/>,
		);
		expect(container).toBeEmptyDOMElement();
	});
});
