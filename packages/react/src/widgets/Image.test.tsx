import { render, screen } from "@testing-library/react";
import type { JSONSchema7 } from "json-schema";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/ui-sdk", async () => ({
	...(await vi.importActual<typeof import("@servicenow/ui-sdk")>(
		"@servicenow/ui-sdk",
	)),
	fetchAttachment: vi.fn(),
}));

import { fetchAttachment } from "@servicenow/ui-sdk";
import { NowForm } from "../components/unstyled/NowForm";

const schema: JSONSchema7 = {
	type: "object",
	properties: {
		photo: {
			type: "string",
			title: "Photo",
			readOnly: true,
			"x-snc-internal-type": "user_image",
		} as JSONSchema7,
	},
};

const { createObjectURL, revokeObjectURL } = URL;

beforeEach(() => {
	URL.createObjectURL = vi.fn(() => "blob:photo");
	URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
	URL.createObjectURL = createObjectURL;
	URL.revokeObjectURL = revokeObjectURL;
	vi.mocked(fetchAttachment).mockReset();
});

describe("user_image field", () => {
	it("shows the attachment as an image", async () => {
		vi.mocked(fetchAttachment).mockResolvedValue(new Blob(["x"]));
		render(<NowForm schema={schema} data={{ photo: "att1" }} />);
		expect(await screen.findByRole("img", { name: "Photo" })).toHaveAttribute(
			"src",
			"blob:photo",
		);
		expect(fetchAttachment).toHaveBeenCalledWith("att1", expect.anything());
	});

	it("shows the image on a display-mode form", async () => {
		vi.mocked(fetchAttachment).mockResolvedValue(new Blob(["x"]));
		render(<NowForm schema={schema} data={{ photo: "att1" }} mode="display" />);
		expect(
			await screen.findByRole("img", { name: "Photo" }),
		).toBeInTheDocument();
	});

	it("shows a placeholder when the field is empty", () => {
		render(<NowForm schema={schema} data={{}} />);
		expect(screen.getByText("—")).toBeInTheDocument();
		expect(fetchAttachment).not.toHaveBeenCalled();
	});

	it("shows a placeholder when the attachment can't be loaded", async () => {
		vi.mocked(fetchAttachment).mockRejectedValue(new Error("404"));
		render(<NowForm schema={schema} data={{ photo: "gone" }} />);
		await vi.waitFor(() => expect(fetchAttachment).toHaveBeenCalled());
		expect(screen.getByText("—")).toBeInTheDocument();
		expect(screen.queryByRole("img")).toBeNull();
	});
});
