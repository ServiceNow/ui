import React from 'react'
import * as RadixCheckbox from '@radix-ui/react-checkbox'
import { CheckIcon, DividerHorizontalIcon } from '@radix-ui/react-icons'
import { cx } from '../lib/cx'

export interface CheckboxProps extends React.ComponentPropsWithoutRef<typeof RadixCheckbox.Root> {
    label?: React.ReactNode
}

export const Checkbox = React.forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox(
    { className, label, id, ...rest },
    ref,
) {
    const generatedId = React.useId()
    const inputId = id ?? generatedId

    const box = (
        <RadixCheckbox.Root
            ref={ref}
            id={inputId}
            className={cx('ds-checkbox', className)}
            {...rest}
        >
            <RadixCheckbox.Indicator className="ds-checkbox__indicator">
                {rest.checked === 'indeterminate' ? (
                    <DividerHorizontalIcon width={12} height={12} />
                ) : (
                    <CheckIcon width={12} height={12} />
                )}
            </RadixCheckbox.Indicator>
        </RadixCheckbox.Root>
    )

    if (label === undefined) return box

    return (
        <label
            className="ds-checkbox-row"
            htmlFor={inputId}
            data-disabled={rest.disabled || undefined}
        >
            {box}
            <span>{label}</span>
        </label>
    )
})
