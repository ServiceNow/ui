/**
 * Anything `cx` accepts: a class string, a number, a nested array, or a falsy
 * value to skip — which is what makes `cond && "class"` work inline.
 */
export type ClassValue =
	| string
	| number
	| false
	| null
	| undefined
	| ClassValue[];

function collect(values: ClassValue[], out: string[]): void {
	for (const v of values) {
		if (!v) continue;
		if (Array.isArray(v)) {
			collect(v, out);
		} else {
			for (const token of String(v).split(/\s+/)) {
				if (token) out.push(token);
			}
		}
	}
}

/**
 * Join class names, dropping falsy values and flattening nested arrays.
 *
 *     cx("ds-button", size && `ds-button--${size}`, className)
 *
 * Whitespace inside a value is normalized, so passing a multi-class string is
 * safe. No deduplication and no conditional-object syntax — this is the
 * hundred-byte subset of `clsx` the components actually need.
 */
export function cx(...values: ClassValue[]): string {
	const tokens: string[] = [];
	collect(values, tokens);
	return tokens.join(" ");
}
