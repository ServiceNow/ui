/**
 * Deterministic Block Kit ids for a field. The same field name always
 * produces the same block_id/action_id, so a `view_submission`/`block_actions`
 * payload can be matched back to the `FieldSpec` that produced it without
 * carrying extra bookkeeping in `private_metadata`.
 *
 * block_id and action_id are the same string on purpose: this catalog uses
 * exactly one interactive element per field, so there's no need for the two
 * ids to diverge.
 */
export function blockIdFor(name: string): string {
	return `f_${name}`;
}

export function actionIdFor(name: string): string {
	return blockIdFor(name);
}

/** Recover the field name from a block_id produced by `blockIdFor`. */
export function fieldNameFromBlockId(blockId: string): string {
	return blockId.startsWith("f_") ? blockId.slice(2) : blockId;
}
