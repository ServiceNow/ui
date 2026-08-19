// Side-effect style imports.
declare module "*.css";
declare module "*.scss";

// The UI page's HTML shell, inlined by the now-sdk build (see
// `src/fluent/ui-pages/`). tsc has no loader for it, so declare the shape the
// bundler produces.
declare module "*.html" {
	const html: string;
	export default html;
}
