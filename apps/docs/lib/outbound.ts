export type Destination = "github" | "now-sdk-docs" | "other";

export function outboundLink(
	href: string,
	origin: string,
): { url: string; destination: Destination } | null {
	const url = new URL(href, origin);
	if (url.origin === origin || !/^https?:$/.test(url.protocol)) return null;
	return { url: url.href, destination: destinationOf(url) };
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
