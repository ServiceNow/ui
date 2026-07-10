/**
 * Wire up the Bolt listeners that back every form registered via
 * `registerSlackForm`. Call once at startup, after all `registerSlackForm`
 * calls have run.
 */

import type { App } from "@slack/bolt";
import { DEFAULT_CALLBACK_ID } from "../form-registry";
import { handleBlockAction } from "./handleBlockAction";
import { handleViewSubmission } from "./handleViewSubmission";

/** Matches the block_id/action_id convention every schema-form field uses
 * (see `view/field-ids.ts`). Scoped so this listener never intercepts an
 * unrelated app's block_actions. */
const SCHEMA_FIELD_ACTION_ID = /^f_/;

export function registerNowSchemaForm(app: App): void {
	app.view(DEFAULT_CALLBACK_ID, handleViewSubmission);
	app.action(SCHEMA_FIELD_ACTION_ID, handleBlockAction);
}
