import React from 'react'
import { cx } from '../lib/cx'

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant
    size?: ButtonSize
    iconOnly?: boolean
    leadingIcon?: React.ReactNode
    trailingIcon?: React.ReactNode
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
    {
        variant = 'primary',
        size = 'md',
        iconOnly = false,
        leadingIcon,
        trailingIcon,
        className,
        children,
        type = 'button',
        ...rest
    },
    ref,
) {
    return (
        <button
            ref={ref}
            type={type}
            className={cx(
                'ds-button',
                `ds-button--${variant}`,
                `ds-button--${size}`,
                iconOnly && 'ds-button--icon',
                className,
            )}
            {...rest}
        >
            {leadingIcon ? <span className="ds-button__icon">{leadingIcon}</span> : null}
            {children}
            {trailingIcon ? <span className="ds-button__icon">{trailingIcon}</span> : null}
        </button>
    )
})
