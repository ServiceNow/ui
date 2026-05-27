import React from 'react'
import 'now-schema-ui'             // registers <now-schema-form> + DSL elements
import 'now-schema-ui/style.css'

/**
 * Variant 2 — sectioned allow-list.
 *
 * Same allow-list semantics as Variant 1, but fields are grouped into named
 * sections via <now-schema-section title="...">. Each section renders as a
 * labeled JSONForms Group in the output.
 */
export default function Sectioned({ sysId }: { sysId: string }) {
    return (
        <now-schema-form table="sys_user" sys-id={sysId}>
            <now-schema-section title="Identity">
                <now-schema-field name="user_name" read-only />
                <now-schema-field name="first_name" />
                <now-schema-field name="last_name" />
                <now-schema-field name="title" />
            </now-schema-section>

            <now-schema-section title="Contact">
                <now-schema-field name="email" />
                <now-schema-field name="phone" />
                <now-schema-field name="mobile_phone" />
            </now-schema-section>

            <now-schema-section title="Organization">
                <now-schema-field name="department" />
                <now-schema-field name="manager" />
                <now-schema-field name="location" />
            </now-schema-section>
        </now-schema-form>
    )
}
