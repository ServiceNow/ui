/**
 * Writing values into copyable JSX. A JSX string attribute has no escapes
 * (`"Say \"Hi\""` doesn't parse) and decodes HTML entities (`&amp;` becomes
 * `&`), and JSX text also collapses whitespace. Values that would change
 * meaning go in an expression container instead, as a JavaScript string.
 */

/** Characters that make a quoted attribute invalid or change its meaning. */
const UNSAFE_ATTR = /["&{}\n\r\t]/;
/** Characters that make text children invalid or change their meaning. */
const UNSAFE_TEXT = /[{}<>&\n\r\t]|^\s|\s$/;

/** `name="value"`, or `name={"value"}` when the value can't be quoted as is. */
export function jsxStringAttr(name: string, value: string): string {
	return UNSAFE_ATTR.test(value)
		? `${name}={${JSON.stringify(value)}}`
		: `${name}="${value}"`;
}

/** Text children as written, or `{"text"}` when JSX would change them. */
export function jsxText(text: string): string {
	return UNSAFE_TEXT.test(text) ? `{${JSON.stringify(text)}}` : text;
}
