/**
 * Scripts for the `incident` probe rules. See `incident-probes.now.ts` for what
 * each case demonstrates and how to trigger it.
 */
import { GlideDateTime, GlideRecord } from "@servicenow/glide";

type Incident = GlideRecord<"incident">;

/**
 * Rewrites values on the way through — `impact` so the change shows in the list's
 * badge column, `description` so it shows in the form. `description` is the field
 * a user edits, `impact` the one they don't, which is what makes this probe cover
 * both halves of the submitted-vs-stored comparison.
 */
export function incidentMutate(current: Incident): void {
	current.setValue("impact", "1");
	current.setValue(
		"description",
		`rewritten by a before business rule at ${new GlideDateTime().getDisplayValue()}`,
	);
}

/**
 * Runs after the transaction commits, so this write cannot be in the response the
 * client already received.
 */
export function incidentAsyncStamp(current: Incident): void {
	const row = new GlideRecord<"incident">("incident");
	if (!row.get(current.getUniqueValue())) return;
	row.setValue(
		"description",
		`written by an async business rule at ${new GlideDateTime().getDisplayValue()}`,
	);
	row.update();
}
