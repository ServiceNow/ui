function splitEncodedQuery(query: string): string[] {
	const terms: string[] = [];
	let term = "";
	for (let i = 0; i < query.length; i++) {
		const char = query[i];
		if (char !== "^") {
			term += char;
		} else if (query[i + 1] === "^") {
			term += "^^";
			i++;
		} else {
			terms.push(term);
			term = "";
		}
	}
	terms.push(term);
	return terms.filter(Boolean);
}

/**
 * Remove every term of an encoded query that starts with one of `prefixes`
 * (e.g. `ORDERBY`, which also matches `ORDERBYDESC`). A `^^` is an escaped
 * caret inside a value and stays in its term.
 *
 * @internal
 */
export function removeQueryTerms(query: string, prefixes: string[]): string {
	return splitEncodedQuery(query)
		.filter((term) => !prefixes.some((prefix) => term.startsWith(prefix)))
		.join("^");
}

/**
 * The field of the first `GROUPBY` term in an encoded query. The platform
 * groups by that term and ignores any later one.
 *
 * @category List API
 */
export function getQueryGroupBy(query: string | undefined): string | undefined {
	const term = splitEncodedQuery(query ?? "").find((t) =>
		t.startsWith("GROUPBY"),
	);
	return term?.slice("GROUPBY".length) || undefined;
}
