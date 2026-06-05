import React from 'react'
import * as RadixAlertDialog from '@radix-ui/react-alert-dialog'
import { cx } from '../lib/cx'

export const AlertDialog = RadixAlertDialog.Root
export const AlertDialogTrigger = RadixAlertDialog.Trigger
export const AlertDialogAction = RadixAlertDialog.Action
export const AlertDialogCancel = RadixAlertDialog.Cancel

export interface AlertDialogContentProps
    extends React.ComponentPropsWithoutRef<typeof RadixAlertDialog.Content> {}

export const AlertDialogContent = React.forwardRef<HTMLDivElement, AlertDialogContentProps>(
    function AlertDialogContent({ className, children, ...rest }, ref) {
        return (
            <RadixAlertDialog.Portal>
                <RadixAlertDialog.Overlay className="ds-overlay" />
                <RadixAlertDialog.Content
                    ref={ref}
                    className={cx('ds-panel', 'ds-dialog-content', className)}
                    {...rest}
                >
                    {children}
                </RadixAlertDialog.Content>
            </RadixAlertDialog.Portal>
        )
    },
)

export const AlertDialogTitle = React.forwardRef<
    HTMLHeadingElement,
    React.ComponentPropsWithoutRef<typeof RadixAlertDialog.Title>
>(function AlertDialogTitle({ className, ...rest }, ref) {
    return (
        <RadixAlertDialog.Title ref={ref} className={cx('ds-dialog-title', className)} {...rest} />
    )
})

export const AlertDialogDescription = React.forwardRef<
    HTMLParagraphElement,
    React.ComponentPropsWithoutRef<typeof RadixAlertDialog.Description>
>(function AlertDialogDescription({ className, ...rest }, ref) {
    return (
        <RadixAlertDialog.Description
            ref={ref}
            className={cx('ds-dialog-description', className)}
            {...rest}
        />
    )
})

export function AlertDialogFooter({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cx('ds-dialog-footer', className)} {...rest} />
}
