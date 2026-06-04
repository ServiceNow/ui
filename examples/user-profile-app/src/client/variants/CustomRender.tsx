import { NowSchemaForm, NowSchemaField } from '@servicenow/now-schema-ui-react'

/**
 * Variant 5 — custom render functions.
 *
 * The `render` prop fully replaces a field's UI. When set, every other prop
 * except `name` is ignored; the function receives `{ value, setValue, schema,
 * name, ... }` and owns the field.
 */
export default function CustomRender({ sysId }: { sysId: string }) {
    return (
        <NowSchemaForm table="sys_user" sysId={sysId}>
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
                            {(value as string) || '— untitled —'}
                        </span>
                        <input
                            type="text"
                            value={(value as string) ?? ''}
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
        </NowSchemaForm>
    )
}
