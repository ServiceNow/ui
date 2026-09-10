import { NowForm } from "@servicenow/nui-react";

/**
 * Variant 1 — table mode.
 *
 * The form fetches schema + record by (table, sysId) and saves on submit.
 * No children, no manual data wiring. The shortest possible consumer.
 */
export default function Default({ sysId }: { sysId: string }) {
	return <NowForm table="sys_user" sysId={sysId} />;
}
