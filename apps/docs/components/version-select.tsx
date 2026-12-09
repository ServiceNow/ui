"use client";

import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "fumadocs-ui/components/ui/popover";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Check, ChevronsUpDown } from "@/components/icons";
import { track } from "@/lib/analytics";
import type { Version } from "@/lib/versions";

type Props = {
	/** Major versions per framework, latest first. */
	versions: Record<string, Version[]>;
	/** Every page URL, to tell whether a page exists in the other version. */
	urls: string[];
	/** The framework to show when the URL doesn't name one, as on the home page. */
	defaultFramework?: string;
};

/** Switches major versions, staying on the same page when the other version
 * has it, else opening its introduction. */
export function VersionSelect({ versions, urls, defaultFramework }: Props) {
	const pathname = usePathname();
	const [open, setOpen] = useState(false);
	// Drop empty segments: with `trailingSlash` the pathname ends in "/".
	const segments = pathname.split("/").filter(Boolean).slice(1);
	const archived = /^v\d+$/.test(segments[0] ?? "");
	const [framework = defaultFramework, ...rest] = archived
		? segments.slice(1)
		: segments;
	const options = framework ? versions[framework] : undefined;
	if (!framework || !options) return null;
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
				<ChevronsUpDown className="text-fd-muted-foreground" />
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
							onClick={() => {
								setOpen(false);
								if (!active)
									track("version_switched", {
										framework,
										from: current,
										to: version.major,
									});
							}}
							aria-current={active ? "true" : undefined}
							className="flex items-center gap-2 rounded-lg p-1.5 text-sm hover:bg-fd-accent hover:text-fd-accent-foreground"
						>
							<span className="font-medium">{version.major}.x</span>
							{i === 0 && (
								<span className="text-[0.8125rem] text-fd-muted-foreground">
									Latest
								</span>
							)}
							<Check
								className={`ms-auto text-fd-primary${active ? "" : " invisible"}`}
							/>
						</Link>
					);
				})}
			</PopoverContent>
		</Popover>
	);
}
