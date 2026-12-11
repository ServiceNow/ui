import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/remark-site-url";
import { source } from "@/lib/source";

export const dynamic = "force-static";

const absolute = (path: string) => `${siteUrl}${path.replace(/\/?$/, "/")}`;

export default function sitemap(): MetadataRoute.Sitemap {
	const paths = ["/", "/playground", ...source.getPages().map((p) => p.url)];
	return paths.map((path) => ({ url: absolute(path) }));
}
