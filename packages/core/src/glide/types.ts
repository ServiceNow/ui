/**
 * Response shapes returned by the `nowSchemaUiForm` GraphQL operation
 * (see `queries.ts`). Loose typing on optional fields — server may omit
 * them depending on field type / permissions / view config.
 */

export type GraphQLFormLayoutResponse = {
    data?: {
        GlideLayout_Query?: {
            formLayout?: FormLayout | null
        }
    }
    errors?: GraphQLError[]
}

export type GraphQLError = {
    message: string
    path?: (string | number)[]
    extensions?: Record<string, unknown>
}

export type FormLayout = {
    baseTable: string
    table: string
    sysId: string
    isValidRecord: boolean
    canReadRecord: boolean
    lastErrorMessage: string
    recordMetadata: { modCount: number }
    formMessages: FormMessage[]
    fieldMessages: FieldMessage[]
    sectionLayout: SectionLayout[]
    recordValues: RecordValue[]
    elementsData: ElementData[]
}

export type FormMessage = {
    message: string
    level: string
}

export type FieldMessage = {
    elementId: string
    fieldMessages: { type: string; message: string }[]
}

/**
 * A section is a list of rows. Each row is a list of "cells", and each
 * cell has a `fields` array (1+ field names rendered in that cell).
 * The default ServiceNow form layout is usually two-column.
 */
export type SectionLayout = {
    sysId: string
    caption: string
    captionDisplay: string
    rows: SectionRow[]
}

export type SectionRow = SectionCell[]

export type SectionCell = {
    fields: string[]
}

export type RecordValue = {
    name: string
    value: string
    displayValue: string
    /** Populated for multi-valued fields (rare in the form context). */
    valuesList: { value: string; displayValue: string }[]
}

/**
 * Per-field metadata. The `dictionary` block is always present; the
 * type-specific fields (`choices`, `reference`, `maxLength`, etc.) appear
 * depending on the element's runtime type (selected via `... on` spreads
 * in the SDL).
 */
export type ElementData = {
    name: string
    dictionary: ElementDictionary
    /** Choice fields (and sometimes reference fields). */
    choices?: { value: string; displayValue: string }[]
    /** Reference target table — populated for ChoiceElementType + ReferenceElementType. */
    reference?: string
    /** Reference display field key. */
    referenceKey?: string
    /** Multi-line / value fields. */
    maxLength?: number
    defaultRows?: number
}

export type ElementDictionary = {
    /** Dictionary's `type` field — often matches `internalType` but can differ for compound types. */
    type: string
    name: string
    label: string
    fieldHint: string
    canWrite: boolean
    canRead: boolean
    canCreate: boolean
    /** Authoritative type for widget dispatch (`string`, `boolean`, `integer`, `glide_date_time`, etc.). */
    internalType: string
    isMandatory: boolean
    sys_readonly: boolean
    attributes: { name: string; value: string }[]
    scope: string
    schemaTableName: string
    maxLength: number
    /**
     * Optional — only present on instances whose schema defines it. Omitted
     * when querying an older instance that doesn't support the field.
     */
    readOnlyOption?: string
}
