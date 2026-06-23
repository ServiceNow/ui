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

export function cx(...values: ClassValue[]): string {
	const tokens: string[] = [];
	collect(values, tokens);
	return tokens.join(" ");
}
