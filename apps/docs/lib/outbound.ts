export type Destination = "github" | "now-sdk-docs" | "other";

/** `site` is where the docs are served: the origin plus any base path. */
export function outboundLink(
	href: string,
	site: string,
): { url: string; destination: Destination } | null {
	const root = new URL(site);
	const url = new URL(href, root);
	if (!/^https?:$/.test(url.protocol) || isOnSite(url, root)) return null;
	return { url: url.href, destination: destinationOf(url) };
}

function isOnSite(url: URL, root: URL) {
	const base = root.pathname.replace(/\/$/, "");
	return (
		url.origin === root.origin &&
		(!base || url.pathname === base || url.pathname.startsWith(`${base}/`))
	);
}

function destinationOf({ hostname, pathname }: URL): Destination {
	if (hostname === "github.com") return "github";
	if (
		hostname === "servicenow.github.io" &&
		(pathname === "/sdk" || pathname.startsWith("/sdk/"))
	)
		return "now-sdk-docs";
	return "other";
}
