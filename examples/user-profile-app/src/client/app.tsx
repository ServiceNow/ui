import { useState } from 'react'
import {
    Card,
    CardHeader,
    CardTitle,
    CardBody,
    Field,
    Input,
    RadioGroup,
    RadioItem,
    Switch,
    ensureDaisyuiStyles,
    setDaisyEnabled,
} from '@servicenow/now-schema-ui-react'
import Default from './variants/Default'
import SchemaFiltered from './variants/SchemaFiltered'
import UiOverrides from './variants/UiOverrides'
import CustomRender from './variants/CustomRender'
import ByoSchema from './variants/ByoSchema'

/**
 * Shell for the demo: one sys_id input, a radio picker for the variant, and
 * a render slot. Each variant is a self-contained file under ./variants/ —
 * open one to see one schema-customization pattern.
 *
 * The shell itself is built from the library's own UI primitives (Card, Field,
 * Input, RadioGroup, Switch) so it demonstrates them alongside the form, and
 * its layout CSS reads from the `--ds-*` design tokens (see app.css) — both
 * the primitives and this chrome re-theme together off the same tokens.
 *
 * Variants are ordered from "use the schema as-is" to "build your own".
 */
type VariantId = 'default' | 'schema-filtered' | 'ui-overrides' | 'custom-render' | 'byo-schema'

const VARIANTS: { id: VariantId; label: string; blurb: string }[] = [
    {
        id: 'default',
        label: 'Default',
        blurb: 'Glide schema + record, rendered as-is.',
    },
    {
        id: 'schema-filtered',
        label: 'Selective markup',
        blurb: 'Render only the fields listed in <NowSchemaField> children.',
    },
    {
        id: 'ui-overrides',
        label: 'UI overrides',
        blurb: 'Default mode + per-field <NowSchemaField> tweaks.',
    },
    {
        id: 'custom-render',
        label: 'Custom render',
        blurb: 'Use the `render` prop to fully replace one field.',
    },
    {
        id: 'byo-schema',
        label: 'Bring-your-own schema',
        blurb: 'No Glide call — hand-rolled schema + data.',
    },
]

export default function App() {
    const [sysId, setSysId] = useState('62826bf03710200044e0bfc8bcbe5df1')
    const [variant, setVariant] = useState<VariantId>('default')
    const [daisy, setDaisy] = useState(false)

    /**
     * Opt into the DaisyUI bridge. The library ships its primitives styled with
     * `ds-*` classes; flipping this on lazily injects DaisyUI's stylesheet (plus
     * the Karuna theme keyed to data-theme="light"), sets the module-scope flag
     * that every `cx()` reads, then re-renders so the mapped `.btn`/`.input`/…
     * classes get appended onto each element. Toggling it off leaves the
     * stylesheet in place but stops appending the classes, reverting to proto.
     */
    function toggleDaisy(next: boolean) {
        if (next) ensureDaisyuiStyles()
        setDaisyEnabled(next)
        setDaisy(next)
    }

    return (
        <div className="example" data-theme={daisy ? 'light' : undefined}>
            <Card raised>
                <CardHeader>
                    <div>
                        <CardTitle>User profile</CardTitle>
                        <p className="example__blurb">
                            Powered by <code>&lt;NowSchemaForm&gt;</code> from{' '}
                            <code>@servicenow/now-schema-ui-react</code>. Enter a user sys_id and
                            pick a variant.
                        </p>
                    </div>
                    <Switch label="DaisyUI" checked={daisy} onCheckedChange={toggleDaisy} />
                </CardHeader>

                <CardBody>
                    <div className="example__section">
                        <Field label="User sys_id" htmlFor="sysId">
                            <Input
                                id="sysId"
                                className="example__mono"
                                value={sysId}
                                onChange={(e) => setSysId(e.target.value)}
                                placeholder="6816f79cc0a8016401c5a33be04be441"
                            />
                        </Field>
                    </div>

                    <div className="example__section">
                        <span className="example__section-label">Variant</span>
                        <RadioGroup
                            value={variant}
                            onValueChange={(v) => setVariant(v as VariantId)}
                        >
                            {VARIANTS.map((v) => (
                                <RadioItem
                                    key={v.id}
                                    value={v.id}
                                    label={
                                        <span className="example__variant-label">
                                            <strong>{v.label}</strong>
                                            <small>{v.blurb}</small>
                                        </span>
                                    }
                                />
                            ))}
                        </RadioGroup>
                    </div>

                    <div className="example__form-host">
                        {variant === 'byo-schema' ? (
                            // BYO schema doesn't need a sys_id.
                            <ByoSchema sysId={sysId} />
                        ) : sysId ? (
                            <>
                                {variant === 'default' && <Default sysId={sysId} />}
                                {variant === 'schema-filtered' && <SchemaFiltered sysId={sysId} />}
                                {variant === 'ui-overrides' && <UiOverrides sysId={sysId} />}
                                {variant === 'custom-render' && <CustomRender sysId={sysId} />}
                            </>
                        ) : (
                            <p className="example__hint">Enter a user sys_id to load the profile.</p>
                        )}
                    </div>
                </CardBody>
            </Card>
        </div>
    )
}
