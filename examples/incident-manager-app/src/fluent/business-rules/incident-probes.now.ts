/**
 * Business rules on `incident` that exercise what `<NowForm>` has to cope with
 * when the server rejects or rewrites a save.
 *
 * Arm one by starting an incident's **Short description** with the rule's marker,
 * then save or delete it from the Incident Response Manager page. Markers keep
 * these out of the way of ordinary use: an incident without one is untouched, and
 * `order: 1000` puts the three `before` rules behind any real rule on the table.
 * The async rule takes `priority` instead (100, the platform default); it runs in
 * its own transaction after the write commits, so it isn't competing for order.
 *
 * > Installing this app puts live rules on `incident` that abort saves and
 * > deletes. The markers keep them off records that don't opt in, but they are
 * > real rules on a core table — install it on a development instance.
 */
import { BusinessRule } from "@servicenow/sdk/core";
import {
	incidentAsyncStamp,
	incidentMutate,
} from "../../server/business-rules/incident-probes";

const TABLE = "incident";

/**
 * `BR_BLOCKED` — the save is rejected outright.
 *
 * The server answers `403` with the reason in the body. `<NowForm>` shows that
 * reason instead of the transport's status line, and keeps the user's edits
 * because a rejected write is not followed by a reload.
 *
 * Uses the declarative `abortAction` field rather than `current.setAbortAction()`
 * in script: from this app's scope the scripted call returned without error and
 * the write committed anyway, so converting this to a script would silently stop
 * it blocking.
 */
BusinessRule({
	$id: Now.ID["incident-probe-abort-declarative"],
	name: "Incident Probe — block save",
	table: TABLE,
	when: "before",
	action: ["update"],
	filterCondition: "short_descriptionSTARTSWITHBR_BLOCKED",
	order: 1000,
	abortAction: true,
	addMessage: true,
	message: "probe: blocked by the declarative Abort action checkbox",
});

/**
 * `BR_NO_DELETE` — the delete is rejected.
 *
 * Same envelope as a blocked save, so the record stays on screen with the reason
 * shown rather than disappearing. Declarative for the reason above.
 */
BusinessRule({
	$id: Now.ID["incident-probe-abort-delete"],
	name: "Incident Probe — block delete",
	table: TABLE,
	when: "before",
	action: ["delete"],
	filterCondition: "short_descriptionSTARTSWITHBR_NO_DELETE",
	order: 1000,
	abortAction: true,
	addMessage: true,
	message: "probe: this incident may not be deleted",
});

/**
 * `BR_MUTATE` — the save succeeds, but not as submitted.
 *
 * The most dangerous case, because it answers `200`: a before rule replaces
 * `description` and sets `impact`, so a form that trusts the status closes over
 * input the server threw away. `saveRecord` catches it by comparing what it sent
 * against the record the response echoes back, and reports `status: 'partial'`
 * with the offending fields.
 *
 * It also covers the other half of that comparison: `impact` is rewritten without
 * the user having touched it, and a derived value must *not* be reported as
 * discarded input.
 */
BusinessRule({
	$id: Now.ID["incident-probe-mutate"],
	name: "Incident Probe — rewrite field values",
	table: TABLE,
	when: "before",
	action: ["insert", "update"],
	filterCondition: "short_descriptionSTARTSWITHBR_MUTATE",
	order: 1000,
	script: incidentMutate,
});

/**
 * `BR_ASYNC` — the record changes after the response was sent.
 *
 * An async rule runs in its own transaction once the write has committed, so its
 * value cannot be in the response the client already has and there is no push
 * channel to announce it. The form is legitimately stale until something re-reads
 * — save, then reload a few seconds later to see `description` change underneath.
 */
BusinessRule({
	$id: Now.ID["incident-probe-async"],
	name: "Incident Probe — async stamp",
	table: TABLE,
	when: "async",
	action: ["insert", "update"],
	filterCondition: "short_descriptionSTARTSWITHBR_ASYNC",
	priority: 100,
	script: incidentAsyncStamp,
});
