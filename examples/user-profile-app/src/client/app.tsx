import React, { useState } from 'react'
import Default from './variants/Default'
import WithOverrides from './variants/WithOverrides'
import AllowList from './variants/AllowList'
import Sectioned from './variants/Sectioned'

/**
 * Shell for the demo: one sys_id input, a radio picker for the variant, and
 * a render slot. Each variant is a self-contained file under ./variants/ —
 * open one to see a single, focused DSL pattern.
 *
 * Variants are ordered from simplest to most structured so a reader can walk
 * the list top-to-bottom and learn one concept per step.
 */
type VariantId = 'default' | 'with-overrides' | 'allow-list' | 'sectioned'

const VARIANTS: { id: VariantId; label: string; blurb: string }[] = [
    {
        id: 'default',
        label: 'Default',
        blurb: 'No children, no flags — every column renders.',
    },
    {
        id: 'with-overrides',
        label: 'With overrides',
        blurb: 'Default view, but children customize / hide a subset.',
    },
    {
        id: 'allow-list',
        label: 'Allow-list (selective)',
        blurb: 'Add `selective` — only the named fields render.',
    },
    {
        id: 'sectioned',
        label: 'Sectioned',
        blurb: 'Sections imply selective mode; fields are grouped.',
    },
]

export default function App() {
    const [sysId, setSysId] = useState('')
    const [variant, setVariant] = useState<VariantId>('default')

    return (
        <div className="example">
            <h1 className="example__title">User profile</h1>
            <p className="example__blurb">
                Powered by <code>&lt;now-schema-form&gt;</code> from <code>now-schema-ui</code>.
                Enter a user sys_id and pick a variant.
            </p>

            <label className="example__input">
                <span>User sys_id</span>
                <input
                    type="text"
                    value={sysId}
                    onChange={(e) => setSysId(e.target.value)}
                    placeholder="6816f79cc0a8016401c5a33be04be441"
                />
            </label>

            <fieldset className="example__variants">
                <legend>Variant</legend>
                {VARIANTS.map((v) => (
                    <label key={v.id} className="example__variant">
                        <input
                            type="radio"
                            name="variant"
                            value={v.id}
                            checked={variant === v.id}
                            onChange={() => setVariant(v.id)}
                        />
                        <span className="example__variant-label">
                            <strong>{v.label}</strong>
                            <small>{v.blurb}</small>
                        </span>
                    </label>
                ))}
            </fieldset>

            <div className="example__form-host">
                {sysId ? (
                    <>
                        {variant === 'default' && <Default sysId={sysId} />}
                        {variant === 'with-overrides' && <WithOverrides sysId={sysId} />}
                        {variant === 'allow-list' && <AllowList sysId={sysId} />}
                        {variant === 'sectioned' && <Sectioned sysId={sysId} />}
                    </>
                ) : (
                    <p className="example__hint">Enter a user sys_id to load the profile.</p>
                )}
            </div>
        </div>
    )
}
