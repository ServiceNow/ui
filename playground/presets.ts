/**
 * Canned configurations the playground can load via the sidebar.
 *
 * One preset per variant in `examples/user-profile-app/src/client/variants/`.
 * The example app's variants use `table` mode (Glide-backed); the playground
 * runs locally with no instance, so each preset wires `schema` + `ui` + `data`
 * from the JSON panels instead. The `<NowSchemaField>` children patterns
 * are identical.
 *
 * Each preset captures every editable surface:
 *   - schema    JSON Schema (structural)
 *   - ui        UI Schema (per-field hints)
 *   - data      current values
 *   - jsx       the JSX markup that wraps schema + ui + data
 *
 * The JSX has these names in scope:
 *   React, NowSchemaForm, NowSchemaField, schema, ui, data, setData
 */

export type Preset = {
    label: string
    /**
     * `'table'` — JSX uses `<NowSchemaForm table sysId>` (mocked: the
     * playground swaps in schema/ui/data from the editors at render time).
     * `'schema'` — JSX uses schema/ui/data props directly.
     */
    mode: 'table' | 'schema'
    schema: unknown
    ui: unknown
    data: unknown
    jsx: string
}

export type PresetGroup = {
    adapter: string
    presets: Record<string, Preset>
}

/** Shared sys_user-like schema used by the first four variants. */
const sysUserSchema = {
    type: 'object',
    properties: {
        user_name: { type: 'string', title: 'User name' },
        first_name: { type: 'string', title: 'First name' },
        last_name: { type: 'string', title: 'Last name' },
        email: { type: 'string', format: 'email', title: 'Email' },
        title: { type: 'string', title: 'Title' },
        department: { type: 'string', title: 'Department' },
        notification: {
            type: 'string',
            title: 'Notification',
            oneOf: [
                { const: 'email', title: 'Email' },
                { const: 'sms', title: 'SMS' },
                { const: 'none', title: 'None' },
            ],
        },
        active: { type: 'boolean', title: 'Active' },
    },
    required: ['user_name'],
}

const sysUserUi = { fields: {} }

const sysUserData = {
    user_name: 'admin',
    first_name: 'System',
    last_name: 'Administrator',
    email: 'admin@example.com',
    title: 'Administrator',
    department: 'IT',
    notification: 'email',
    active: true,
}

const defaultPreset: Preset = {
    label: 'Default',
    mode: 'table',
    schema: sysUserSchema,
    ui: sysUserUi,
    data: sysUserData,
    jsx: `<NowSchemaForm table="sys_user" sysId="abc123" />`,
}

const schemaFiltered: Preset = {
    label: 'Schema filtered',
    mode: 'table',
    schema: sysUserSchema,
    ui: sysUserUi,
    data: sysUserData,
    jsx: `<NowSchemaForm table="sys_user" sysId="abc123" selective>
    <NowSchemaField name="user_name" readOnly />
    <NowSchemaField name="first_name" />
    <NowSchemaField name="last_name" />
    <NowSchemaField name="email" />
    <NowSchemaField name="title" />
    <NowSchemaField name="department" />
</NowSchemaForm>`,
}

const uiOverrides: Preset = {
    label: 'UI overrides',
    mode: 'table',
    schema: sysUserSchema,
    ui: sysUserUi,
    data: sysUserData,
    jsx: `<NowSchemaForm table="sys_user" sysId="abc123">
    <NowSchemaField name="user_name" placeholder="e.g. admin" />
    <NowSchemaField name="email" description="Where we send notifications" />
    <NowSchemaField name="notification" widget="radio" />
</NowSchemaForm>`,
}

const customRender: Preset = {
    label: 'Custom render',
    mode: 'table',
    schema: sysUserSchema,
    ui: sysUserUi,
    data: sysUserData,
    jsx: `<NowSchemaForm table="sys_user" sysId="abc123">
    <NowSchemaField
        name="title"
        render={({ value, setValue }) => (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                    style={{
                        padding: '2px 8px',
                        borderRadius: 12,
                        background: '#dbeafe',
                        color: '#1e3a8a',
                        fontSize: 12,
                        fontWeight: 600,
                    }}
                >
                    {value || '— untitled —'}
                </span>
                <input
                    type="text"
                    value={value ?? ''}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="edit title…"
                    style={{
                        flex: 1,
                        padding: '4px 8px',
                        border: '1px solid #c0c7d0',
                        borderRadius: 4,
                        font: 'inherit',
                    }}
                />
            </div>
        )}
    />
</NowSchemaForm>`,
}

const kitchenSink: Preset = {
    label: 'Kitchen sink (all widgets)',
    mode: 'schema',
    schema: {
        type: 'object',
        properties: {
            short_description: { type: 'string', title: 'Short description', maxLength: 160 },
            description: {
                type: 'string',
                title: 'Description',
                description: 'Rendered as textarea via UI Schema',
                maxLength: 4000,
            },
            active: { type: 'boolean', title: 'Active' },
            priority_count: { type: 'integer', title: 'Priority order', minimum: 0, maximum: 10 },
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
                title: 'Priority (radio)',
                oneOf: [
                    { const: '1', title: '1 - Critical' },
                    { const: '2', title: '2 - High' },
                    { const: '3', title: '3 - Moderate' },
                    { const: '4', title: '4 - Low' },
                ],
            },
            opened_at: { type: 'string', format: 'date-time', title: 'Opened at' },
            due_date: { type: 'string', format: 'date', title: 'Due date' },
            email: { type: 'string', format: 'email', title: 'Contact email' },
            homepage: { type: 'string', format: 'uri', title: 'Homepage' },
            api_token: { type: 'string', title: 'API token (password)' },
            assigned_to: {
                type: 'string',
                title: 'Assigned to (reference)',
                'x-snc-reference': { table: 'sys_user', displayField: 'name' },
            },
            unknown_type: { type: 'string', format: 'binary', title: 'Unknown format (fallback)' },
        },
        required: ['short_description'],
    },
    ui: {
        fields: {
            description: {
                'ui:widget': 'textarea',
                'ui:placeholder': 'Type some details…',
                'ui:options': { rows: 5 },
            },
            priority: { 'ui:widget': 'radio' },
            api_token: { 'ui:widget': 'password' },
        },
    },
    data: {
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
        assigned_to: 'abc123',
        unknown_type: '(binary data)',
    },
    jsx: `<NowSchemaForm
    schema={schema}
    ui={ui}
    data={data}
    onChange={setData}
/>`,
}

const empty: Preset = {
    label: 'Empty (start from scratch)',
    mode: 'schema',
    schema: { type: 'object', properties: {} },
    ui: { fields: {} },
    data: {},
    jsx: `<NowSchemaForm
    schema={schema}
    ui={ui}
    data={data}
    onChange={setData}
/>`,
}

const byoSchema: Preset = {
    label: 'BYO schema',
    mode: 'schema',
    schema: {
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
    },
    ui: {
        fields: {
            body: { 'ui:widget': 'textarea', 'ui:options': { rows: 4 } },
            priority: { 'ui:widget': 'radio' },
        },
    },
    data: { title: 'Hello, world', priority: 'med', published: true },
    jsx: `<NowSchemaForm
    schema={schema}
    ui={ui}
    data={data}
    onChange={setData}
/>`,
}

export const PRESET_GROUPS: PresetGroup[] = [
    {
        adapter: 'React',
        presets: {
            default: defaultPreset,
            'schema-filtered': schemaFiltered,
            'ui-overrides': uiOverrides,
            'custom-render': customRender,
            'byo-schema': byoSchema,
            'kitchen-sink': kitchenSink,
            empty,
        },
    },
    // Future: { adapter: 'Vue', presets: { ... } }, { adapter: 'Angular', ... }
]

/** Flat lookup for switching presets by id. */
export const PRESETS: Record<string, Preset> = Object.fromEntries(
    PRESET_GROUPS.flatMap((g) => Object.entries(g.presets))
)
