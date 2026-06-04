import { useState } from 'react'
import { NowSchemaForm, type UISchema } from '@servicenow/now-schema-ui-react'

/**
 * Variant 4 — bring-your-own schema.
 *
 * No Glide call. Hand-rolled JSON Schema + UI Schema + data. Demonstrates
 * that the form is table-agnostic; it renders any JSON Schema. The path an
 * agent would use to compose forms from scratch.
 */
const schema = {
    type: 'object',
    properties: {
        title: { type: 'string', title: 'Title', maxLength: 80 },
        body: { type: 'string', title: 'Body' },
        priority: {
            type: 'string',
            title: 'Priority',
            oneOf: [
                { const: 'low', title: 'Low' },
                { const: 'med', title: 'Medium' },
                { const: 'high', title: 'High' },
            ],
        },
        published: { type: 'boolean', title: 'Published' },
        due_date: { type: 'string', format: 'date', title: 'Due date' },
    },
    required: ['title'],
} as const

const ui: UISchema = {
    fields: {
        body: { 'ui:widget': 'textarea', 'ui:options': { rows: 4 } },
        priority: { 'ui:widget': 'radio' },
    },
}

export default function ByoSchema(_props: { sysId: string }) {
    const [data, setData] = useState<Record<string, unknown>>({
        title: 'Hello, world',
        priority: 'med',
        published: true,
    })

    return <NowSchemaForm schema={schema as any} ui={ui} data={data} onChange={setData} />
}
