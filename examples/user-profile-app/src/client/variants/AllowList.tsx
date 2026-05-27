import React from 'react'
import 'now-schema-ui'             // registers <now-schema-form> + DSL elements
import 'now-schema-ui/style.css'

/**
 * Variant 1 — allow-list.
 *
 * The simplest DSL shape: list the fields you want, in the order you want them.
 * Anything not named here is excluded from the form.
 */
export default function AllowList({ sysId }: { sysId: string }) {
    return (
        <now-schema-form table="sys_user" sys-id={sysId}>
            <now-schema-field name="user_name" read-only />
            <now-schema-field name="first_name" />
            <now-schema-field name="last_name" />
            <now-schema-field name="email" />
            <now-schema-field name="title" />
            <now-schema-field name="department" />
        </now-schema-form>
    )
}
