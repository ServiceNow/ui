import { vanillaRenderers, vanillaCells } from '@jsonforms/vanilla-renderers'
import ReferenceRenderer, { referenceTester } from './ReferenceRenderer'
import FieldWrapper, { fieldWrapperTester } from './FieldWrapper'

/**
 * Renderer pack consumed by <JsonForms renderers={renderers}>.
 *
 * Order (with ranks):
 *   FieldWrapper       (rank 50)  — wraps every Control in
 *                                    <div data-field="..." class="now-schema-form__field">,
 *                                    then re-dispatches to the renderer below.
 *   ReferenceRenderer  (rank 10)  — read-only display for reference fields.
 *   vanilla-renderers  (rank 1+)  — JSONForms defaults for string, number,
 *                                    boolean, enum, date, etc.
 *
 * To customize a single field, a coding agent prepends a higher-rank
 * { tester, renderer } pair (e.g. rank 60) — or relies on the data-field
 * attribute via CSS, no JS change needed.
 */
export const renderers = [
    { tester: fieldWrapperTester, renderer: FieldWrapper },
    { tester: referenceTester, renderer: ReferenceRenderer },
    ...vanillaRenderers,
]

/**
 * Cell pack consumed by <JsonForms cells={cells}>.
 *
 * JSONForms uses "cells" for the actual input widgets (text, date, checkbox,
 * enum, etc.). Without this prop, controls render but fields show nothing
 * and the console logs "No applicable cell found".
 */
export const cells = [...vanillaCells]
