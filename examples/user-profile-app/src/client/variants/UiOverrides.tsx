import { NowSchemaForm, NowSchemaField } from '@servicenow/now-schema-ui-react'

/**
 * Variant 3 — table mode with per-field overrides.
 *
 * Default rendering of every field, with <NowSchemaField> children layering
 * tweaks (placeholder, description, forced widget) on top of the schema.
 */
export default function UiOverrides({ sysId }: { sysId: string }) {
    return (
        <NowSchemaForm table="sys_user" sysId={sysId}>
            <NowSchemaField name="user_name" placeholder="e.g. admin" readOnly />
            <NowSchemaField name="email" description="Where we send notifications" />
            <NowSchemaField name="notification" widget="radio" />
        </NowSchemaForm>
    )
}
