"use client";

import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "fumadocs-ui/components/ui/popover";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Version } from "@/lib/versions";

type Props = {
	/** Major versions per framework, latest first. */
	versions: Record<string, Version[]>;
	/** Every page URL, to tell whether a page exists in the other version. */
	urls: string[];
};

/**
 * Switches between the major versions of the current framework's docs: the
 * latest at /docs/<framework>/…, older ones at /docs/v<major>/<framework>/….
 * Keeps the reader on the same page when the other version has it, else opens
 * that version's introduction.
 *
 * Built from the same popover as the sidebar's framework picker, so the two
 * look and behave alike.
 */
export function VersionSelect({ versions, urls }: Props) {
	const pathname = usePathname();
	const [open, setOpen] = useState(false);
	// Drop empty segments: with `trailingSlash` the pathname ends in "/".
	const segments = pathname.split("/").filter(Boolean).slice(1);
	const archived = /^v\d+$/.test(segments[0] ?? "");
	const [framework, ...rest] = archived ? segments.slice(1) : segments;
	const options = versions[framework];
	if (!options) return null;
	const current = archived ? segments[0] : options[0].major;

	const hrefFor = (target: Version) => {
		const samePage = [target.base, ...rest].join("/");
		return urls.includes(samePage) ? samePage : target.base;
	};

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger
				aria-label={`Version ${current}.x`}
				className="me-1 flex items-center gap-1 rounded-lg border bg-fd-secondary/50 py-1 ps-2 pe-1.5 text-xs font-medium text-fd-secondary-foreground transition-colors hover:bg-fd-accent data-[popup-open]:bg-fd-accent data-[popup-open]:text-fd-accent-foreground"
			>
				{current}.x
				<ChevronsUpDown />
			</PopoverTrigger>
			<PopoverContent
				align="start"
				className="flex min-w-36 flex-col gap-1 p-1"
			>
				{options.map((version, i) => {
					const active = version.major === current;
					return (
						<Link
							key={version.major}
							href={hrefFor(version)}
							onClick={() => setOpen(false)}
							aria-current={active ? "true" : undefined}
							className="flex items-center gap-2 rounded-lg p-1.5 text-sm hover:bg-fd-accent hover:text-fd-accent-foreground"
						>
							<span className="font-medium">{version.major}.x</span>
							{i === 0 && (
								<span className="text-[0.8125rem] text-fd-muted-foreground">
									Latest
								</span>
							)}
							<Check visible={active} />
						</Link>
					);
				})}
			</PopoverContent>
		</Popover>
	);
}

function ChevronsUpDown() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			className="size-3.5 shrink-0 text-fd-muted-foreground"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="m7 15 5 5 5-5" />
			<path d="m7 9 5-5 5 5" />
		</svg>
	);
}

function Check({ visible }: { visible: boolean }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			className={`ms-auto size-3.5 shrink-0 text-fd-primary${visible ? "" : " invisible"}`}
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M20 6 9 17l-5-5" />
		</svg>
	);
}
