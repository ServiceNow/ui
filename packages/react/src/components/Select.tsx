import React from 'react'
import * as RadixSelect from '@radix-ui/react-select'
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from '@radix-ui/react-icons'
import { cx } from '../lib/cx'

export const Select = RadixSelect.Root
export const SelectGroup = RadixSelect.Group
export const SelectValue = RadixSelect.Value

export interface SelectTriggerProps
    extends React.ComponentPropsWithoutRef<typeof RadixSelect.Trigger> {}

export const SelectTrigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps>(
    function SelectTrigger({ className, children, ...rest }, ref) {
        return (
            <RadixSelect.Trigger ref={ref} className={cx('ds-select-trigger', className)} {...rest}>
                {children}
                <RadixSelect.Icon className="ds-select-trigger__icon">
                    <ChevronDownIcon />
                </RadixSelect.Icon>
            </RadixSelect.Trigger>
        )
    },
)

export interface SelectContentProps
    extends React.ComponentPropsWithoutRef<typeof RadixSelect.Content> {}

export const SelectContent = React.forwardRef<HTMLDivElement, SelectContentProps>(
    function SelectContent(
        { className, children, position = 'popper', sideOffset = 4, ...rest },
        ref,
    ) {
        return (
            <RadixSelect.Portal>
                <RadixSelect.Content
                    ref={ref}
                    position={position}
                    sideOffset={sideOffset}
                    className={cx('ds-select-content', className)}
                    {...rest}
                >
                    <RadixSelect.ScrollUpButton className="ds-select-scroll-button">
                        <ChevronUpIcon />
                    </RadixSelect.ScrollUpButton>
                    <RadixSelect.Viewport className="ds-select-viewport">
                        {children}
                    </RadixSelect.Viewport>
                    <RadixSelect.ScrollDownButton className="ds-select-scroll-button">
                        <ChevronDownIcon />
                    </RadixSelect.ScrollDownButton>
                </RadixSelect.Content>
            </RadixSelect.Portal>
        )
    },
)

export interface SelectItemProps extends React.ComponentPropsWithoutRef<typeof RadixSelect.Item> {}

export const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(function SelectItem(
    { className, children, ...rest },
    ref,
) {
    return (
        <RadixSelect.Item ref={ref} className={cx('ds-select-item', className)} {...rest}>
            <RadixSelect.ItemIndicator className="ds-select-item__indicator">
                <CheckIcon width={12} height={12} />
            </RadixSelect.ItemIndicator>
            <RadixSelect.ItemText>{children}</RadixSelect.ItemText>
        </RadixSelect.Item>
    )
})

export interface SelectLabelProps
    extends React.ComponentPropsWithoutRef<typeof RadixSelect.Label> {}

export const SelectLabel = React.forwardRef<HTMLDivElement, SelectLabelProps>(function SelectLabel(
    { className, ...rest },
    ref,
) {
    return <RadixSelect.Label ref={ref} className={cx('ds-select-label', className)} {...rest} />
})

export const SelectSeparator = React.forwardRef<
    HTMLDivElement,
    React.ComponentPropsWithoutRef<typeof RadixSelect.Separator>
>(function SelectSeparator({ className, ...rest }, ref) {
    return (
        <RadixSelect.Separator ref={ref} className={cx('ds-select-separator', className)} {...rest} />
    )
})
