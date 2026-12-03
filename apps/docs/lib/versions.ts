import latestMajors from "@/generated/versions.json";
import { source } from "./source";

const VERSION = /^v\d+$/;

export const isVersion = (segment: string | undefined) =>
	segment !== undefined && VERSION.test(segment);

/** One major version of a framework's docs. */
export type Version = {
	/** `v0`, `v1`… */
	major: string;
	/** Where the version's pages start: `/docs/react` (latest) or `/docs/v1/react`. */
	base: string;
};

/**
 * The majors each framework has docs for, latest first. The latest lives at
 * /docs/<framework> and its major comes from the package (scripts/sync-docs.mjs
 * records it); older majors are the content/docs/v<major>/<framework> folders.
 */
export function getVersions(): Record<string, Version[]> {
	const latest: Record<string, string> = latestMajors;
	const archived = new Map<string, Set<string>>();
	for (const page of source.getPages()) {
		const [major, framework] = page.slugs;
		if (!isVersion(major) || !framework || major === latest[framework])
			continue;
		if (!archived.has(framework)) archived.set(framework, new Set());
		archived.get(framework)?.add(major);
	}
	const byNumber = (a: string, b: string) =>
		Number(b.slice(1)) - Number(a.slice(1));
	return Object.fromEntries(
		Object.entries(latest).map(([framework, major]) => [
			framework,
			[
				{ major, base: `/docs/${framework}` },
				...[...(archived.get(framework) ?? [])]
					.sort(byNumber)
					.map((old) => ({ major: old, base: `/docs/${old}/${framework}` })),
			],
		]),
	);
}
