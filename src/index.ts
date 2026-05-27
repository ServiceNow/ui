/**
 * Public API of the form package.
 *
 * Side-effect: importing this module registers the <now-schema-form>, <now-schema-field>,
 * and <now-schema-section> custom elements so they can be used immediately from HTML
 * or JSX.
 */

import './components/form/element'
import './components/form/children-elements'

export { defineNowSchemaForm, NowSchemaFormElement } from './components/form/element'
export { defineDslElements, NowSchemaFieldElement, NowSchemaSectionElement } from './components/form/children-elements'

// DSL types for power users / agents that build their own form variants.
export type { DslConfig, DslNode, FieldOverride, SectionDef } from './components/form/dsl'
export { parseChildren, collectFieldOrder, isDslConfigActive } from './components/form/dsl'

// Lower-level building blocks — exported so a coding agent can compose its own
// variants (e.g., a different layout) without forking the package.
export { useNowSchemaForm } from './components/form/use-form'
export { metaToJsonSchema, metaToUiSchema, recordToData } from './components/form/transform'
export { fetchTableMeta, fetchRecord, updateRecord } from './api'
export { renderers, cells } from './components/form/renderers'

// JSONForms re-exports for escape-hatch / custom-renderer authoring.
// Surfacing the most commonly used primitives means consumers don't need to
// install @jsonforms separately just to write a custom renderer.
export { JsonForms, withJsonFormsControlProps } from '@jsonforms/react'
export {
    rankWith,
    and,
    or,
    not,
    isControl,
    schemaMatches,
    schemaTypeIs,
    optionIs,
    formatIs,
    uiTypeIs,
} from '@jsonforms/core'
export type {
    ControlProps,
    RankedTester,
    JsonSchema,
    UISchemaElement,
} from '@jsonforms/core'
