/**
 * The incident schema forms: "New Incident" (opened from the list's button,
 * submitted via `insertRecord`) and "Edit Incident" (opened per-record from
 * each list item's accessory button, pre-filled from the current record,
 * submitted via `updateRecord`).
 *
 * The schema itself is derived from ServiceNow's incident form layout via
 * `loadGlideForm`, the same source `useGlideForm`/`<NowSchemaForm table=...>`
 * use in the React/Ink examples (see `incident-manager-app`'s
 * `IncidentFormDialog`) — not hand-written. `loadGlideForm(table, "-1")`
 * fetches the empty/new-record layout ("-1" is ServiceNow's sentinel sys_id
 * for "new/uncreated record" — the same fallback `IncidentFormDialog` uses);
 * both the create and edit form share that same structure, since the
 * record's *values* differ per edit but the layout's fields don't.
 */

import type { UISchema } from "@servicenow/core-components";
import {
	insertRecord,
	loadGlideForm,
	matchKeyword,
	updateRecord,
} from "@servicenow/core-components";
import { registerSlackForm } from "@servicenow/slack-components";
import type { JSONSchema7 } from "json-schema";

export const INCIDENT_TABLE = "incident";
export const NEW_INCIDENT_FORM_ID = "new-incident";
export const EDIT_INCIDENT_FORM_ID = "edit-incident";

const isReferenceField = matchKeyword("x-snc-reference");

/**
 * Fields forced read-only by name rather than by type — `number` isn't
 * marked `readOnly` in the schema (ServiceNow's dictionary doesn't flag it;
 * the auto-numbering is enforced by a business rule instead), but a user
 * should never be able to type over the platform's own incident number.
 */
const FORCE_READ_ONLY_FIELDS = new Set(["number"]);

/**
 * True for field types the Slack adapter's widget catalog can't edit yet
 * (string/boolean/number/select/textarea are supported — see AGENTS.md's
 * Slack adapter section): reference fields (`caller_id`, `assignment_group`,
 * ...) and date/date-time fields (`opened_at`, ...).
 */
function isUnsupportedFieldType(prop: JSONSchema7): boolean {
	if (isReferenceField(prop)) return true;
	return prop.format === "date" || prop.format === "date-time";
}

/**
 * `formLayoutToJsonSchema`'s property order follows the raw `elementsData`
 * list, not the form's actual visual layout — flattening `ui.layout.sections`
 * (built from the real section/row layout) gives the field order a user
 * would actually see on the ServiceNow form. Fields the section layout
 * doesn't mention (rare) are appended in their original schema order.
 *
 * The "-1" new-record layout's `sectionLayout` lists the primary (untabbed)
 * section — short_description, priority, etc., which actually renders ABOVE
 * the tab strip — last, after the real tabs (Notes, Related Records,
 * Resolution Information, ...), which keep their authored left-to-right
 * order. So only that trailing section moves to the front; the rest are
 * left as-is. Rows/cells within a section are already in the right order.
 */
function fieldOrderFromLayout(schema: JSONSchema7, ui: UISchema): string[] {
	const ordered: string[] = [];
	const seen = new Set<string>();
	const allSections = ui.layout?.sections ?? [];
	const sections = allSections.length
		? [allSections[allSections.length - 1], ...allSections.slice(0, -1)]
		: allSections;
	for (const section of sections) {
		for (const row of section.rows) {
			for (const cell of row) {
				for (const name of cell.fields) {
					if (schema.properties?.[name] && !seen.has(name)) {
						ordered.push(name);
						seen.add(name);
					}
				}
			}
		}
	}
	for (const name of Object.keys(schema.properties ?? {})) {
		if (!seen.has(name)) ordered.push(name);
	}
	return ordered;
}

/**
 * Narrows the full form layout schema down to what the modal renders — every
 * field the layout includes, in the form's actual visual order (see
 * `fieldOrderFromLayout`), with unsupported types and `FORCE_READ_ONLY_FIELDS`
 * forced read-only rather than dropped, so they still show up as plain text
 * (preferring a display value — see `displayValues` in app.ts) instead of
 * vanishing. Unlike a hand-picked field list, this stays in sync
 * automatically as the underlying view changes.
 */
function narrowSchema(schema: JSONSchema7, ui: UISchema): JSONSchema7 {
	const properties: Record<string, JSONSchema7> = {};
	for (const name of fieldOrderFromLayout(schema, ui)) {
		const prop = schema.properties?.[name];
		if (!prop || typeof prop !== "object") continue;
		const field = prop as JSONSchema7;
		const forceReadOnly =
			FORCE_READ_ONLY_FIELDS.has(name) || isUnsupportedFieldType(field);
		properties[name] = forceReadOnly ? { ...field, readOnly: true } : field;
	}
	return {
		type: "object",
		properties,
		required: (schema.required ?? []).filter((name) => name in properties),
	};
}

/**
 * Post an ephemeral notice back to wherever a modal was opened from, using
 * the response_url captured off the triggering interaction — no Slack
 * client handle is threaded through `onSubmit`. Used for both success
 * confirmations and error notifications (`ack()` already closed the modal
 * by the time `onSubmit` runs — see `handleViewSubmission` — so this is the
 * only way left to tell the user something failed).
 */
async function postNotice(
	responseUrl: string | undefined,
	text: string,
): Promise<void> {
	if (!responseUrl) return;
	await fetch(responseUrl, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			response_type: "ephemeral",
			replace_original: false,
			text,
		}),
	});
}

/**
 * `insertRecord`/`updateRecord` throw with a message like
 * `HTTP 403 Forbidden for /api/now/ui/glideRecord/... — {"error":{"detail":
 * "Operation against file 'incident' was aborted by Business Rule '...'",
 * ...}}` (see `connect.ts`'s fetch client) — pull out just the `detail`/
 * `message` for a user-facing notice.
 *
 * The JSON tail is truncated to 200 characters at the source, so it often
 * doesn't parse as a whole — but the `detail` field itself is usually still
 * intact (it comes before the longer `message` field, which gets cut off
 * instead), so pull it out with a regex first and only fall back to a full
 * `JSON.parse` (then the raw message) if that fails.
 */
function friendlyErrorMessage(error: unknown): string {
	const message = error instanceof Error ? error.message : String(error);

	const detailMatch = message.match(/"detail"\s*:\s*"((?:[^"\\]|\\.)*)"/);
	if (detailMatch) {
		try {
			return JSON.parse(`"${detailMatch[1]}"`);
		} catch {
			return detailMatch[1];
		}
	}

	const jsonStart = message.indexOf("{");
	if (jsonStart >= 0) {
		try {
			const parsed = JSON.parse(message.slice(jsonStart));
			const detail = parsed?.error?.detail ?? parsed?.error?.message;
			if (typeof detail === "string" && detail) return detail;
		} catch {
			// Truncated/invalid JSON tail — fall through to the raw message.
		}
	}
	return message;
}

/**
 * Loads the incident form layout once and registers both Slack forms from
 * it. Call at startup, before `registerNowSchemaForm(app)` — forms must be
 * registered deterministically at boot, since `view.private_metadata` only
 * carries a `formId` reference into this registry, not the schema itself.
 *
 * @param defaultCallerSysId sys_id of the sys_user recorded as `caller_id` on
 * every incident this bot creates — mandatory on a stock incident form but a
 * reference field, so the modal only shows it as read-only text (see
 * `narrowSchema`); this is what actually sets it. Only applied on create;
 * editing an existing incident leaves its caller untouched. Optional — left
 * unset (demo/dev use), the create request simply omits `caller_id` and lets
 * ServiceNow apply its own default/validation.
 */
export async function registerIncidentForms(
	defaultCallerSysId?: string,
): Promise<void> {
	// "-1" is ServiceNow's sentinel sys_id for "new/uncreated record" — the
	// same value incident-manager-app's useGlideForm("incident", sysId ?? "-1")
	// falls back to. Omitting sysId entirely resolves to an empty string
	// instead, which the form layout resolver doesn't treat the same way and
	// can come back with no elements at all.
	const { schema: formLayoutSchema, ui } = await loadGlideForm(
		INCIDENT_TABLE,
		"-1",
	);
	const schema = narrowSchema(formLayoutSchema, ui);

	registerSlackForm(NEW_INCIDENT_FORM_ID, {
		title: "New Incident",
		submitLabel: "Create",
		schema,
		onSubmit: async ({ values, meta }) => {
			const { responseUrl } =
				(meta as { responseUrl?: string } | undefined) ?? {};
			try {
				const record = await insertRecord(INCIDENT_TABLE, {
					...values,
					// Overrides values.caller_id, which is always empty here — the
					// field is read-only in the modal (see narrowSchema), so nothing
					// ever sets it there.
					...(defaultCallerSysId ? { caller_id: defaultCallerSysId } : {}),
				});
				await postNotice(
					responseUrl,
					`:white_check_mark: Created incident *${record.number ?? record.sys_id}* — ${values.short_description}`,
				);
			} catch (error) {
				await postNotice(
					responseUrl,
					`:x: Couldn't create the incident: ${friendlyErrorMessage(error)}`,
				);
			}
		},
	});

	registerSlackForm(EDIT_INCIDENT_FORM_ID, {
		title: "Edit Incident",
		submitLabel: "Save",
		schema,
		onSubmit: async ({ values, meta }) => {
			const { sysId, number, responseUrl } =
				(meta as
					| { sysId?: string; number?: string; responseUrl?: string }
					| undefined) ?? {};
			if (!sysId) {
				throw new Error("edit-incident submission is missing meta.sysId");
			}
			try {
				await updateRecord(INCIDENT_TABLE, sysId, values);
				await postNotice(
					responseUrl,
					`:white_check_mark: Saved incident *${number ?? sysId}*.`,
				);
			} catch (error) {
				await postNotice(
					responseUrl,
					`:x: Couldn't save incident *${number ?? sysId}*: ${friendlyErrorMessage(error)}`,
				);
			}
		},
	});
}
