import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX();

// The workspace packages resolve to symlinks outside this app, so point
// Turbopack at the monorepo root.
const monorepoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

// Production builds are a static export for GitHub Pages. DOCS_BASE_PATH
// (e.g. /pr-preview/pr-12) serves the site from a sub-path; unset serves it
// from the domain root.
const rawBasePath = (process.env.DOCS_BASE_PATH ?? "").replace(/\/+$/, "");
const basePath =
	rawBasePath && !rawBasePath.startsWith("/") ? `/${rawBasePath}` : rawBasePath;

/** @type {import('next').NextConfig} */
const config = {
	reactStrictMode: true,
	turbopack: { root: monorepoRoot },
	outputFileTracingRoot: monorepoRoot,
	trailingSlash: true,
	basePath,
	// Read by lib/base-path.ts for URLs Next does not prefix on its own.
	env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

/** @type {(phase: string) => import('next').NextConfig} */
export default (phase) => {
	if (phase === "phase-development-server") {
		// A static export has no server, so the `.md` rewrites (and the Accept
		// negotiation in proxy.ts) only exist in dev. In the export,
		// scripts/finalize-export.mjs places the Markdown files instead.
		return withMDX({
			...config,
			async rewrites() {
				return [
					{
						source: "/docs/:path*.md",
						destination: "/llms.mdx/docs/:path*.md",
					},
					{
						source: "/docs/:path*.txt",
						destination: "/llms.mdx/docs/:path*.txt",
					},
				];
			},
		});
	}
	return withMDX({
		...config,
		output: "export",
		images: { unoptimized: true },
	});
};
