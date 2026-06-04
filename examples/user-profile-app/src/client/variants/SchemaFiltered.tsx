import { NowSchemaForm, NowSchemaField } from '@servicenow/now-schema-ui-react'

/**
 * Variant 2 — selective markup.
 *
 * `selective` switches the form to render only the listed fields, in markup
 * order. Table prop still drives schema + record loading; each named field
 * picks up its correct widget from the Glide-derived schema.
 */
export default function SchemaFiltered({ sysId }: { sysId: string }) {
    return (
        <NowSchemaForm table="sys_user" sysId={sysId} selective>
            <NowSchemaField name="user_name" readOnly />
            <NowSchemaField name="first_name" />
            <NowSchemaField name="last_name" />
            <NowSchemaField name="email" />
            <NowSchemaField name="title" />
            <NowSchemaField name="department" />
        </NowSchemaForm>
    )
}
