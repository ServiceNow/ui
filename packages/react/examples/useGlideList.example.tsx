import { useGlideList } from "@servicenow/react-components/hooks/useGlideList";
import { useState } from "react";

const PAGE_SIZE = 20;

export default function Example() {
	const [offset, setOffset] = useState(0);

	// Options are compared by value, so an inline object is safe — it won't
	// refetch on every render. Previous rows stay visible while the next page
	// loads, so the table never blanks out between pages.
	const { records, total, loading, error, tableLabel } = useGlideList(
		"incident",
		{
			fields: ["number", "short_description", "state"],
			query: "active=true",
			orderBy: "number",
			orderDir: "desc",
			limit: PAGE_SIZE,
			offset,
		},
	);

	if (error) return <p role="alert">{error}</p>;

	return (
		<div aria-busy={loading}>
			<h3>
				{tableLabel} ({total ?? "…"})
			</h3>

			<ul>
				{(records ?? []).map((record) => (
					<li key={record.sysId}>
						{record.fields.number?.displayValue} —{" "}
						{record.fields.short_description?.displayValue}
					</li>
				))}
			</ul>

			<button
				type="button"
				disabled={offset === 0}
				onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
			>
				Previous
			</button>
			<button
				type="button"
				disabled={total !== undefined && offset + PAGE_SIZE >= total}
				onClick={() => setOffset(offset + PAGE_SIZE)}
			>
				Next
			</button>
		</div>
	);
}
