import React from 'react'
import 'now-schema-ui'             // registers <now-schema-form> + DSL elements
import 'now-schema-ui/style.css'

/**
 * Variant 4 — sectioned.
 *
 * The presence of any <now-schema-section> child implicitly triggers selective
 * mode — sections only make sense when the consumer is naming the field set.
 * No `selective` attribute needed (though adding one is harmless).
 *
 * Each section renders as a labeled JSONForms Group in the output.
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
