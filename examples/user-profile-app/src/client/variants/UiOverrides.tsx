import { NowField, NowForm } from "@servicenow/react-components";

/**
 * Variant 3 — table mode with per-field overrides.
 *
 * Default rendering of every field, with <NowField> children layering
 * tweaks (placeholder, description, forced widget) on top of the schema.
 */
export default function UiOverrides({ sysId }: { sysId: string }) {
	return (
		<NowForm table="sys_user" sysId={sysId}>
			<NowField name="user_name" placeholder="e.g. admin" readOnly />
			<NowField name="email" description="Where we send notifications" />
			<NowField name="notification" widget="radio" />
		</NowForm>
	);
}
