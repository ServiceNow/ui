/**
 * The one way to say "a record that doesn't exist yet".
 *
 * Every SDK call and adapter hook takes `sysId?: string` and treats an omitted
 * sys_id, `""` and `"-1"` alike: all three mean a new record, and are sent to
 * the instance as `"-1"`. Only `"-1"` gets the platform's create form (its
 * layout, defaults and create-mode actions); an empty sys_id gets an empty,
 * invalid form with no fields.
 */

/**
 * The sys_id the platform uses for a record that hasn't been created yet.
 *
 * @category Form API
 */
export const NEW_RECORD_SYS_ID = "-1";

/**
 * Whether `sysId` stands for a record that doesn't exist yet: omitted, `null`,
 * `""` or {@link NEW_RECORD_SYS_ID}.
 *
 * @category Form API
 */
export function isNewRecord(sysId: string | null | undefined): boolean {
	return !sysId || sysId === NEW_RECORD_SYS_ID;
}

/** The sys_id to send: the record's own, else {@link NEW_RECORD_SYS_ID}. */
export function toRequestSysId(sysId: string | null | undefined): string {
	return isNewRecord(sysId) ? NEW_RECORD_SYS_ID : (sysId as string);
}
