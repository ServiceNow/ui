/**
 * `view.private_metadata` round trip.
 *
 * Slack's Bolt app process is stateless between interaction callbacks — each
 * `view_submission`/`block_actions` payload must carry everything the server
 * needs to reconstruct state. We keep this small by storing only a `formId`
 * (an indirection into the in-process form registry — see `form-registry.ts`)
 * plus the current field values, not the schema itself.
 *
 * Slack hard-caps `private_metadata` at 3000 characters; encoding throws
 * rather than silently truncating so an oversized form fails fast in
 * development instead of losing data in production.
 */

const PRIVATE_METADATA_LIMIT = 3000;

export type PrivateMetadata = {
	formId: string;
	values: Record<string, unknown>;
	meta?: Record<string, unknown>;
};

export function encodePrivateMetadata(data: PrivateMetadata): string {
	const json = JSON.stringify(data);
	if (json.length > PRIVATE_METADATA_LIMIT) {
		throw new Error(
			`[slack-components] private_metadata is ${json.length} characters, ` +
				`exceeding Slack's ${PRIVATE_METADATA_LIMIT}-character limit for ` +
				`formId "${data.formId}". Reduce the number of fields or the size ` +
				"of the values being carried across the round trip.",
		);
	}
	return json;
}

export function decodePrivateMetadata(
	raw: string | undefined,
): PrivateMetadata {
	if (!raw) {
		throw new Error(
			"[slack-components] Missing view.private_metadata — this view was " +
				"not built by buildSchemaView.",
		);
	}
	const data = JSON.parse(raw) as PrivateMetadata;
	if (typeof data.formId !== "string") {
		throw new Error(
			"[slack-components] view.private_metadata is missing a formId.",
		);
	}
	return { formId: data.formId, values: data.values ?? {}, meta: data.meta };
}
