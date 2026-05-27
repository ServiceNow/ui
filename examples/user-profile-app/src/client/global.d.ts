// Handles importing CSS modules as side-effects (used by main.tsx).
declare module '*.css'
declare module '*.scss'

// JSX type declarations for the custom elements shipped by now-schema-ui.
// React 19 dropped the global JSX namespace, so we augment React's own.
import type {} from 'react'
declare module 'react' {
    namespace JSX {
        interface IntrinsicElements {
            'now-schema-form': React.DetailedHTMLProps<
                React.HTMLAttributes<HTMLElement> & {
                    table?: string
                    'sys-id'?: string
                    view?: string
                    'include-all'?: boolean | ''
                },
                HTMLElement
            >
            'now-schema-field': React.DetailedHTMLProps<
                React.HTMLAttributes<HTMLElement> & {
                    name?: string
                    widget?: string
                    label?: string
                    'read-only'?: boolean | ''
                    rows?: number | string
                    hint?: string
                    placeholder?: string
                    'addon-before'?: string
                    'addon-after'?: string
                },
                HTMLElement
            >
            'now-schema-section': React.DetailedHTMLProps<
                React.HTMLAttributes<HTMLElement>,
                HTMLElement
            >
        }
    }
}
