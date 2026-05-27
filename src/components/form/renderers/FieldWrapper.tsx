import React, { useMemo } from 'react'
import {
    rankWith,
    isControl,
    type RankedTester,
    type ControlProps,
} from '@jsonforms/core'
import { JsonFormsDispatch } from '@jsonforms/react'
import { vanillaRenderers } from '@jsonforms/vanilla-renderers'
import ReferenceRenderer, { referenceTester } from './ReferenceRenderer'

/**
 * Wraps every Control with `<div data-field="..." class="now-schema-form__field">`
 * so consumer CSS can target individual fields by name:
 *
 *     .now-schema-form [data-field="state"] { ... }
 *
 * Implementation: this renderer claims every Control at the highest rank,
 * then re-dispatches via <JsonFormsDispatch> with a renderer list that
 * excludes itself. The next-best renderer (ReferenceRenderer for ref fields,
 * otherwise vanilla-renderers' InputControl) actually paints the contents.
 */
const FieldWrapper = (props: ControlProps) => {
    const { schema, uischema, path, enabled, visible } = props
    const fieldName = path?.split('.').pop() ?? ''
    const options = ((uischema as any)?.options ?? {}) as Record<string, unknown>
    const addonBefore = typeof options.addonBefore === 'string' ? options.addonBefore : undefined
    const addonAfter = typeof options.addonAfter === 'string' ? options.addonAfter : undefined

    // Renderer list for the inner dispatch — excludes FieldWrapper itself,
    // otherwise we'd recurse forever.
    const innerRenderers = useMemo(
        () => [
            { tester: referenceTester, renderer: ReferenceRenderer },
            ...vanillaRenderers,
        ],
        []
    )

    return (
        <div className="now-schema-form__field" data-field={fieldName}>
            {addonBefore !== undefined ? (
                <span className="now-schema-form__addon-before" aria-hidden="true">
                    {addonBefore}
                </span>
            ) : null}
            <JsonFormsDispatch
                schema={schema}
                uischema={uischema}
                path={path}
                renderers={innerRenderers as any}
                enabled={enabled}
                visible={visible}
            />
            {addonAfter !== undefined ? (
                <span className="now-schema-form__addon-after" aria-hidden="true">
                    {addonAfter}
                </span>
            ) : null}
        </div>
    )
}

/**
 * Highest rank so it claims every Control before ReferenceRenderer (rank 10)
 * or any vanilla control (rank 1+).
 */
export const fieldWrapperTester: RankedTester = rankWith(50, isControl)

export default FieldWrapper
