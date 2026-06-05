import React from 'react'
import * as RadixToggle from '@radix-ui/react-toggle'
import * as RadixToggleGroup from '@radix-ui/react-toggle-group'
import { cx } from '../lib/cx'

export interface ToggleProps extends React.ComponentPropsWithoutRef<typeof RadixToggle.Root> {}

export const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(
    { className, ...rest },
    ref,
) {
    return <RadixToggle.Root ref={ref} className={cx('ds-toggle', className)} {...rest} />
})

export type ToggleGroupProps = React.ComponentPropsWithoutRef<typeof RadixToggleGroup.Root>

export const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(function ToggleGroup(
    props,
    ref,
) {
    const { className, ...rest } = props as ToggleGroupProps & { className?: string }
    return (
        <RadixToggleGroup.Root
            ref={ref}
            className={cx('ds-toggle-group', className)}
            {...(rest as ToggleGroupProps)}
        />
    )
})

export interface ToggleGroupItemProps
    extends React.ComponentPropsWithoutRef<typeof RadixToggleGroup.Item> {}

export const ToggleGroupItem = React.forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
    function ToggleGroupItem({ className, ...rest }, ref) {
        return (
            <RadixToggleGroup.Item ref={ref} className={cx('ds-toggle', className)} {...rest} />
        )
    },
)
