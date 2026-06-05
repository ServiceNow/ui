import React from 'react'
import { cx } from '../lib/cx'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    invalid?: boolean
    leadingAffix?: React.ReactNode
    trailingAffix?: React.ReactNode
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
    { className, invalid, leadingAffix, trailingAffix, style, ...rest },
    ref,
) {
    const input = (
        <input
            ref={ref}
            className={cx('ds-input', className)}
            aria-invalid={invalid || undefined}
            style={style}
            {...rest}
        />
    )

    if (!leadingAffix && !trailingAffix) return input

    return (
        <span
            className="ds-input-wrap"
            style={{
                ['--_pad-left' as string]: leadingAffix ? '28px' : undefined,
                ['--_pad-right' as string]: trailingAffix ? '28px' : undefined,
            }}
        >
            {leadingAffix ? (
                <span className="ds-input-wrap__affix ds-input-wrap__affix--leading">{leadingAffix}</span>
            ) : null}
            {input}
            {trailingAffix ? (
                <span className="ds-input-wrap__affix ds-input-wrap__affix--trailing">{trailingAffix}</span>
            ) : null}
        </span>
    )
})

export interface FieldProps {
    label?: React.ReactNode
    hint?: React.ReactNode
    error?: React.ReactNode
    htmlFor?: string
    children: React.ReactNode
    className?: string
}

export function Field({ label, hint, error, htmlFor, children, className }: FieldProps) {
    return (
        <div className={cx('ds-field', className)}>
            {label ? (
                <label className="ds-field__label" htmlFor={htmlFor}>
                    {label}
                </label>
            ) : null}
            {children}
            {error ? <span className="ds-field__error">{error}</span> : null}
            {!error && hint ? <span className="ds-field__hint">{hint}</span> : null}
        </div>
    )
}
