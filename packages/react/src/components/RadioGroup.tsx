import React from 'react'
import * as RadixRadio from '@radix-ui/react-radio-group'
import { cx } from '../lib/cx'

export interface RadioGroupProps extends React.ComponentPropsWithoutRef<typeof RadixRadio.Root> {}

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
    { className, orientation = 'vertical', ...rest },
    ref,
) {
    return (
        <RadixRadio.Root
            ref={ref}
            orientation={orientation}
            className={cx(
                'ds-radio-group',
                orientation === 'horizontal' && 'ds-radio-group--horizontal',
                className,
            )}
            {...rest}
        />
    )
})

export interface RadioItemProps extends React.ComponentPropsWithoutRef<typeof RadixRadio.Item> {
    label?: React.ReactNode
}

export const RadioItem = React.forwardRef<HTMLButtonElement, RadioItemProps>(function RadioItem(
    { className, label, id, ...rest },
    ref,
) {
    const generatedId = React.useId()
    const radioId = id ?? generatedId

    const control = (
        <RadixRadio.Item ref={ref} id={radioId} className={cx('ds-radio', className)} {...rest}>
            <RadixRadio.Indicator className="ds-radio__indicator" />
        </RadixRadio.Item>
    )

    if (label === undefined) return control

    return (
        <label
            className="ds-radio-row"
            htmlFor={radioId}
            data-disabled={rest.disabled || undefined}
        >
            {control}
            <span>{label}</span>
        </label>
    )
})
