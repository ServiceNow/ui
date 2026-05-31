import React from 'react'
import 'now-schema-ui'             // registers <now-schema-form> + DSL elements
import 'now-schema-ui/style.css'

/**
 * Variant 2 — default mode with overrides.
 *
 * No flag is set. The form still renders every column (default behavior),
 * but the <now-schema-field> children act as per-field overrides — adding
 * a hint here, hiding a noisy field there, changing a label.
 *
 * Use this when you want "show everything, just tweak a few." For an
 * allow-list (only the named fields), switch to the `selective` flag —
 * see AllowList.tsx.
 */
export default function WithOverrides({ sysId }: { sysId: string }) {
    return (
        <now-schema-form table="sys_user" sys-id={sysId}>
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
