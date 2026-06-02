/**
 * Phase 1 + 2 smoke test.
 *
 * Hand-rolled JSON Schema with one field per widget type so you can sanity-
 * check the full catalog without spinning up the example app. Imports the
 * new vanilla modules directly from src/.
 *
 * Run from the library root:
 *     pnpm smoke
 */

import { renderForm } from '../src/components/form/render/index'
import { FormStore } from '../src/components/form/store'
import { registerDefaultWidgets } from '../src/widgets/index'

const schema = {
    type: 'object',
    properties: {
        short_description: {
            type: 'string',
            title: 'Short description',
            maxLength: 160,
        },
        description: {
            type: 'string',
            title: 'Description',
            description: 'Optional longer notes (rendered as textarea via UI Schema)',
            maxLength: 4000,
        },
        active: {
            type: 'boolean',
            title: 'Active',
        },
        priority_count: {
            type: 'integer',
            title: 'Priority order',
            minimum: 0,
            maximum: 10,
        },
        risk_score: {
            type: 'number',
            title: 'Risk score',
            description: 'Decimal allowed',
            minimum: 0,
            maximum: 100,
        },
        state: {
            type: 'string',
            title: 'State (select)',
            oneOf: [
                { const: '1', title: 'New' },
                { const: '2', title: 'In Progress' },
                { const: '6', title: 'Resolved' },
                { const: '7', title: 'Closed' },
            ],
        },
        priority: {
            type: 'string',
            title: 'Priority (radio via UI Schema)',
            oneOf: [
                { const: '1', title: '1 - Critical' },
                { const: '2', title: '2 - High' },
                { const: '3', title: '3 - Moderate' },
                { const: '4', title: '4 - Low' },
            ],
        },
        opened_at: {
            type: 'string',
            format: 'date-time',
            title: 'Opened at',
        },
        due_date: {
            type: 'string',
            format: 'date',
            title: 'Due date',
        },
        email: {
            type: 'string',
            format: 'email',
            title: 'Contact email',
        },
        homepage: {
            type: 'string',
            format: 'uri',
            title: 'Homepage',
        },
        api_token: {
            type: 'string',
            title: 'API token (password via UI Schema)',
        },
        // No widget matches — exercises the fallback.
        unknown_type: {
            type: 'string',
            format: 'binary',
            title: 'Unknown format',
        },
    },
    required: ['short_description'],
} as const

const ui = {
    fields: {
        description: {
            'ui:widget': 'textarea',
            'ui:placeholder': 'Type some details…',
            'ui:options': { rows: 5 },
        },
        priority: { 'ui:widget': 'radio' },
        api_token: { 'ui:widget': 'password' },
    },
}

registerDefaultWidgets()

const store = new FormStore()
function seed() {
    store.reset({
        short_description: 'Email is down',
        description: '',
        active: true,
        priority_count: 3,
        risk_score: 7.5,
        state: '2',
        priority: '2',
        opened_at: '2026-06-01T09:30:00',
        due_date: '2026-06-15',
        email: 'admin@example.com',
        homepage: 'https://example.com',
        api_token: '',
        unknown_type: '(binary data)',
    })
}
seed()

const host = document.getElementById('form-host')!
function render() {
    renderForm(host, { schema: schema as any, ui, store })
}
render()

const dataEl = document.getElementById('data')!
const lastChangeEl = document.getElementById('last-change')!
function refreshPanels(_data: Record<string, unknown>, lastChange?: { name: string; value: unknown }) {
    dataEl.textContent = JSON.stringify(store.data, null, 2)
    lastChangeEl.textContent = lastChange
        ? JSON.stringify(lastChange, null, 2)
        : '(none yet)'
}
refreshPanels(store.data)
store.subscribe(refreshPanels)

document.getElementById('seed')!.addEventListener('click', () => {
    seed()
    render()
    refreshPanels(store.data)
})
document.getElementById('clear')!.addEventListener('click', () => {
    store.reset({})
    render()
    refreshPanels(store.data)
})
