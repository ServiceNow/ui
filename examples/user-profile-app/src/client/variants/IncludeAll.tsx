import React from 'react'
import 'now-schema-ui'             // registers <now-schema-form> + DSL elements
import 'now-schema-ui/style.css'

/**
 * Variant 3 — include-all with overrides.
 *
 * Setting `include-all` on <now-schema-form> flips the DSL from allow-list mode
 * to override mode: every column from the table renders, and children only
 * customize a subset.
 *
 * Useful when you want "show everything, just tweak a few." Sections are
 * disallowed in this mode (they don't compose with "everything else just
 * shows up" — the library logs a console warning if you try).
 */
export default function IncludeAll({ sysId }: { sysId: string }) {
    return (
        <now-schema-form table="sys_user" sys-id={sysId} include-all>
            <now-schema-field name="user_name" read-only label="Username" />
            <now-schema-field name="email" hint="Primary contact email" />
            <now-schema-field name="phone" addon-before="☎" />
            <now-schema-field name="locked_out" label="Locked out?" />
            {/* Drop noisy / sensitive columns the default view would include. */}
            <now-schema-field name="password" hidden />
            <now-schema-field name="password_needs_reset" hidden />
            <now-schema-field name="source" hidden />
        </now-schema-form>
    )
}
