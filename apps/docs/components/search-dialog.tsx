"use client";

import { useStaticSearch } from "fumadocs-core/search/client/orama-static";
import {
	SearchDialog,
	SearchDialogClose,
	SearchDialogContent,
	SearchDialogHeader,
	SearchDialogIcon,
	SearchDialogInput,
	SearchDialogList,
	SearchDialogOverlay,
	type SearchItemType,
} from "fumadocs-ui/components/dialog/search";
import type { SharedProps } from "fumadocs-ui/contexts/search";
import { useRef } from "react";
import { track } from "@/lib/analytics";
import { withBasePath } from "@/lib/base-path";

export default function TrackedSearchDialog(props: SharedProps) {
	const search = useStaticSearch({ from: withBasePath("/api/search") });
	// Fumadocs groups matching table rows into one item; each row is its own result.
	const results = (search.data?.items ?? []).flatMap((item) =>
		item.type === "table" ? item.rows : [item],
	);
	const query = search.search.trim();
	// The dialog reopens with the last query, which isn't a new search.
	const settled = useRef("");

	const onOpenChange = (open: boolean) => {
		props.onOpenChange(open);
		if (open) return;
		const count = results.length;
		// Choosing a result closes the dialog first, then calls onSelect.
		setTimeout(() => {
			if (query && query !== settled.current)
				track("search_closed_without_result", { result_count: count });
			settled.current = query;
		});
	};

	const onSelect = (item: SearchItemType) => {
		settled.current = query;
		if (item.type === "action") return;
		track("search_result_opened", {
			url: item.url,
			position: results.findIndex((result) => result.id === item.id) + 1,
			result_count: results.length,
		});
	};

	return (
		<SearchDialog
			{...search}
			{...props}
			onOpenChange={onOpenChange}
			onSelect={onSelect}
		>
			<SearchDialogOverlay />
			<SearchDialogContent>
				<SearchDialogHeader>
					<SearchDialogIcon />
					<SearchDialogInput />
					<SearchDialogClose />
				</SearchDialogHeader>
				<SearchDialogList />
			</SearchDialogContent>
		</SearchDialog>
	);
}
