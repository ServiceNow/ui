import React from 'react'
import * as RadixSwitch from '@radix-ui/react-switch'
import { cx } from '../lib/cx'

export interface SwitchProps extends React.ComponentPropsWithoutRef<typeof RadixSwitch.Root> {
    label?: React.ReactNode
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
    { className, label, id, ...rest },
    ref,
) {
    const generatedId = React.useId()
    const switchId = id ?? generatedId

    const control = (
        <RadixSwitch.Root ref={ref} id={switchId} className={cx('ds-switch', className)} {...rest}>
            <RadixSwitch.Thumb className="ds-switch__thumb" />
        </RadixSwitch.Root>
    )

    if (label === undefined) return control

    return (
        <label
            className="ds-switch-row"
            htmlFor={switchId}
            data-disabled={rest.disabled || undefined}
        >
            {control}
            <span>{label}</span>
        </label>
    )
})
