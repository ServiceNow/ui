import React from 'react'
import * as RadixAccordion from '@radix-ui/react-accordion'
import { ChevronDownIcon } from '@radix-ui/react-icons'
import { cx } from '../lib/cx'

export const Accordion = React.forwardRef<
    HTMLDivElement,
    React.ComponentPropsWithoutRef<typeof RadixAccordion.Root>
>(function Accordion({ className, ...rest }, ref) {
    return (
        <RadixAccordion.Root
            ref={ref}
            className={cx('ds-accordion', className)}
            {...(rest as React.ComponentPropsWithoutRef<typeof RadixAccordion.Root>)}
        />
    )
})

export const AccordionItem = React.forwardRef<
    HTMLDivElement,
    React.ComponentPropsWithoutRef<typeof RadixAccordion.Item>
>(function AccordionItem({ className, ...rest }, ref) {
    return <RadixAccordion.Item ref={ref} className={cx('ds-accordion-item', className)} {...rest} />
})

export const AccordionTrigger = React.forwardRef<
    HTMLButtonElement,
    React.ComponentPropsWithoutRef<typeof RadixAccordion.Trigger>
>(function AccordionTrigger({ className, children, ...rest }, ref) {
    return (
        <RadixAccordion.Header className="ds-accordion-header">
            <RadixAccordion.Trigger
                ref={ref}
                className={cx('ds-accordion-trigger', className)}
                {...rest}
            >
                <span>{children}</span>
                <ChevronDownIcon className="ds-accordion-trigger__chevron" />
            </RadixAccordion.Trigger>
        </RadixAccordion.Header>
    )
})

export const AccordionContent = React.forwardRef<
    HTMLDivElement,
    React.ComponentPropsWithoutRef<typeof RadixAccordion.Content>
>(function AccordionContent({ className, children, ...rest }, ref) {
    return (
        <RadixAccordion.Content ref={ref} className={cx('ds-accordion-content', className)} {...rest}>
            <div className="ds-accordion-content__inner">{children}</div>
        </RadixAccordion.Content>
    )
})
