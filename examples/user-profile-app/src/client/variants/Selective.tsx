import { NowField, NowForm } from "@servicenow/react-components";

/**
 * Variant 2 — selective markup.
 *
 * `selective` switches the form to render only the listed fields, in markup
 * order. Table prop still drives schema + record loading; each named field
 * picks up its correct widget from the Glide-derived schema.
 */
export default function Selective({ sysId }: { sysId: string }) {
	return (
		<NowForm table="sys_user" sysId={sysId} selective>
			<NowField name="user_name" readOnly />
			<NowField name="first_name" />
			<NowField name="last_name" />
			<NowField name="email" />
			<NowField name="title" />
			<NowField name="department" />
		</NowForm>
	);
}
