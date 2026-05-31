import React from 'react'
import 'now-schema-ui'             // registers <now-schema-form> + DSL elements
import 'now-schema-ui/style.css'

/**
 * Variant 3 — allow-list (selective).
 *
 * Setting the `selective` flag on <now-schema-form> switches modes: only the
 * named <now-schema-field> children render. Anything not named here is
 * excluded entirely. Order matches the order written.
 */
export default function AllowList({ sysId }: { sysId: string }) {
    return (
        <now-schema-form table="sys_user" sys-id={sysId} selective>
            <now-schema-field name="user_name" read-only />
            <now-schema-field name="first_name" />
            <now-schema-field name="last_name" />
            <now-schema-field name="email" />
            <now-schema-field name="title" />
            <now-schema-field name="department" />
        </now-schema-form>
    )
}
