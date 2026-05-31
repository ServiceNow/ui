import React from 'react'
import 'now-schema-ui'             // registers <now-schema-form> + DSL elements
import 'now-schema-ui/style.css'

/**
 * Variant 1 — default.
 *
 * The simplest possible use of <now-schema-form>: no children, no flags.
 * Every column from the table (minus HIDDEN_BY_DEFAULT system fields)
 * renders in dictionary order. This is the baseline; the other variants
 * build on it.
 */
export default function Default({ sysId }: { sysId: string }) {
    return <now-schema-form table="sys_user" sys-id={sysId} />
}
