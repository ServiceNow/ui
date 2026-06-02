// Side-effect CSS imports.
declare module '*.css'
declare module '*.scss'

// Package subpath CSS — TS's wildcard CSS module resolver doesn't auto-match
// subpath imports through `exports`, so declare it explicitly.
declare module 'now-schema-ui/style.css'

// JSX type for the <now-schema-form> custom element. The schema/ui/data/
// displayValues inputs are JS objects set via property binding (typically
// through a ref + useEffect in React), not attributes — keeping them off
// the JSX type avoids React 19 trying to do attribute-style coercion.
import type {} from 'react'
declare module 'react' {
    namespace JSX {
        interface IntrinsicElements {
            'now-schema-form': React.DetailedHTMLProps<
                React.HTMLAttributes<HTMLElement>,
                HTMLElement
            >
        }
    }
}
