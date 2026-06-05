import { DAISY_MAP, isDaisyEnabled } from './daisy'

export type ClassValue = string | number | false | null | undefined | ClassValue[]

function collect(values: ClassValue[], out: string[]): void {
    for (const v of values) {
        if (!v) continue
        if (Array.isArray(v)) {
            collect(v, out)
        } else {
            // Split so multi-class strings and the className prop are tokenised;
            // re-joining with spaces below reproduces the original output.
            for (const token of String(v).split(/\s+/)) {
                if (token) out.push(token)
            }
        }
    }
}

export function cx(...values: ClassValue[]): string {
    const tokens: string[] = []
    collect(values, tokens)

    // When DaisyUI mode is on, keep every `ds-*` class and append its mapped
    // DaisyUI equivalent alongside it (map, don't replace).
    if (isDaisyEnabled()) {
        const mapped: string[] = []
        for (const token of tokens) {
            const daisy = DAISY_MAP[token]
            if (daisy) mapped.push(daisy)
        }
        tokens.push(...mapped)
    }

    return tokens.join(' ')
}
