import { describe, expect, it } from "vitest";
import {
	decodePrivateMetadata,
	encodePrivateMetadata,
} from "./private-metadata";

describe("encodePrivateMetadata / decodePrivateMetadata", () => {
	it("round-trips formId, values, and meta", () => {
		const data = {
			formId: "f1",
			values: { active: true, name: "Ada" },
			meta: { channelId: "C123" },
		};
		const encoded = encodePrivateMetadata(data);
		expect(decodePrivateMetadata(encoded)).toEqual(data);
	});

	it("omits meta when not provided", () => {
		const encoded = encodePrivateMetadata({ formId: "f1", values: {} });
		expect(decodePrivateMetadata(encoded)).toEqual({
			formId: "f1",
			values: {},
			meta: undefined,
		});
	});

	it("throws when the encoded payload exceeds Slack's 3000-character limit", () => {
		expect(() =>
			encodePrivateMetadata({
				formId: "f1",
				values: { blob: "x".repeat(3000) },
			}),
		).toThrow(/3000/);
	});

	it("throws when private_metadata is missing", () => {
		expect(() => decodePrivateMetadata(undefined)).toThrow(
			/Missing view.private_metadata/,
		);
	});

	it("throws when private_metadata has no formId", () => {
		expect(() => decodePrivateMetadata(JSON.stringify({ values: {} }))).toThrow(
			/missing a formId/,
		);
	});
});
