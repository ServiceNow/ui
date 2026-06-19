import type { ListRecord } from "@servicenow/core-components";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../hooks/useGlideList", () => ({
	useGlideList: vi.fn(),
}));

import { useGlideList } from "../hooks/useGlideList";
import { NowList } from "./NowList";

type UseGlideListReturn = ReturnType<typeof useGlideList>;

function makeUseGlideListResult(
	overrides: Partial<UseGlideListReturn> = {},
): UseGlideListReturn {
	return {
		records: [],
		total: 0,
		columns: [],
		tableLabel: "Incident",
		defaultSort: undefined,
		loading: false,
		error: null,
		...overrides,
	};
}

function makeRecord(
	sysId: string,
	fields: Record<string, { value: string; displayValue: string }>,
): ListRecord {
	return { sysId, fields };
}

beforeEach(() => {
	vi.mocked(useGlideList).mockReturnValue(makeUseGlideListResult());
});

/* ─── data mode ─── */

describe("NowList — data mode", () => {
	const records: ListRecord[] = [
		makeRecord("1", {
			number: { value: "INC001", displayValue: "INC001" },
			state: { value: "1", displayValue: "New" },
		}),
		makeRecord("2", {
			number: { value: "INC002", displayValue: "INC002" },
			state: { value: "2", displayValue: "In Progress" },
		}),
	];

	it("renders a table with provided records", () => {
		render(<NowList records={records} />);
		expect(screen.getByRole("table")).toBeInTheDocument();
	});

	it("renders one row per record", () => {
		render(<NowList records={records} />);
		expect(screen.getAllByRole("row")).toHaveLength(3); // thead + 2 tbody rows
	});

	it("infers column headers from the first record's field names (excluding sys_id)", () => {
		render(<NowList records={records} />);
		expect(
			screen.getByRole("columnheader", { name: "number" }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("columnheader", { name: "state" }),
		).toBeInTheDocument();
	});

	it("renders display values in cells by default", () => {
		render(<NowList records={records} />);
		expect(screen.getByText("New")).toBeInTheDocument();
	});

	it("renders raw value when column.raw is true", () => {
		render(
			<NowList
				records={records}
				columns={[{ field: "number" }, { field: "state", raw: true }]}
			/>,
		);
		expect(screen.getByText("1")).toBeInTheDocument();
	});

	it("uses a custom render function when provided", () => {
		render(
			<NowList
				records={records}
				columns={[
					{
						field: "number",
						render: (rec) => (
							<span data-testid="custom">{rec.fields.number?.value}</span>
						),
					},
				]}
			/>,
		);
		expect(screen.getAllByTestId("custom")).toHaveLength(2);
	});

	it("shows emptyMessage when records is empty", () => {
		render(<NowList records={[]} emptyMessage="Nothing here" />);
		expect(screen.getByText("Nothing here")).toBeInTheDocument();
	});

	it("shows default empty message when records is empty", () => {
		render(<NowList records={[]} />);
		expect(screen.getByText("No records.")).toBeInTheDocument();
	});

	it("renders the caption when provided", () => {
		render(<NowList records={records} caption="Open Incidents" />);
		expect(screen.getByText("Open Incidents")).toBeInTheDocument();
	});

	it("does not render a caption element when not provided", () => {
		const { container } = render(<NowList records={records} />);
		expect(container.querySelector(".ds-list__caption")).toBeNull();
	});

	it("applies custom className to the root element", () => {
		const { container } = render(
			<NowList records={records} className="my-list" />,
		);
		expect(container.querySelector(".my-list")).toBeInTheDocument();
	});

	it("calls onRowClick with the record when a row is clicked", () => {
		const onRowClick = vi.fn();
		render(<NowList records={records} onRowClick={onRowClick} />);
		const rows = screen.getAllByRole("row");
		// rows[0] is thead, rows[1] is first data row
		fireEvent.click(rows[1]);
		expect(onRowClick).toHaveBeenCalledWith(records[0]);
	});

	it("calls onRowClick via keyboard Enter on a row", () => {
		const onRowClick = vi.fn();
		render(<NowList records={records} onRowClick={onRowClick} />);
		const rows = screen.getAllByRole("row");
		fireEvent.keyDown(rows[1], { key: "Enter" });
		expect(onRowClick).toHaveBeenCalledWith(records[0]);
	});

	it("calls onRowClick via keyboard Space on a row", () => {
		const onRowClick = vi.fn();
		render(<NowList records={records} onRowClick={onRowClick} />);
		const rows = screen.getAllByRole("row");
		fireEvent.keyDown(rows[1], { key: " " });
		expect(onRowClick).toHaveBeenCalledWith(records[0]);
	});

	it("does not make rows interactive when onRowClick is absent", () => {
		render(<NowList records={records} />);
		const rows = screen.getAllByRole("row");
		expect(rows[1]).not.toHaveAttribute("tabindex");
	});

	it("uses getRowKey when provided", () => {
		render(
			<NowList
				records={records}
				columns={[{ field: "number" }]}
				getRowKey={(r) => `key-${r.sysId}`}
			/>,
		);
		expect(screen.getByRole("table")).toBeInTheDocument();
	});

	it("respects column label override", () => {
		render(
			<NowList
				records={records}
				columns={[{ field: "number", label: "Ticket #" }]}
			/>,
		);
		expect(
			screen.getByRole("columnheader", { name: "Ticket #" }),
		).toBeInTheDocument();
	});

	it("applies column width style", () => {
		render(
			<NowList records={records} columns={[{ field: "number", width: 120 }]} />,
		);
		const th = screen.getByRole("columnheader", { name: "number" });
		expect(th).toHaveStyle({ width: "120px" });
	});

	it("sets data-align on header and cells", () => {
		const { container } = render(
			<NowList
				records={records}
				columns={[{ field: "number", align: "center" }]}
			/>,
		);
		expect(
			container.querySelector('[data-align="center"]'),
		).toBeInTheDocument();
	});

	it("shows an empty cell when a column field is not present on the record", () => {
		const rec: ListRecord[] = [
			makeRecord("1", { name: { value: "Alice", displayValue: "Alice" } }),
		];
		const { container } = render(
			<NowList
				records={rec}
				columns={[{ field: "name" }, { field: "missing" }]}
			/>,
		);
		const cells = container.querySelectorAll("td .ds-list__cell-text");
		expect(cells[1].textContent).toBe("");
	});

	it("falls back to the field value when displayValue is empty", () => {
		const rec: ListRecord[] = [
			makeRecord("1", { state: { value: "1", displayValue: "" } }),
		];
		render(<NowList records={rec} columns={[{ field: "state" }]} />);
		expect(screen.getByText("1")).toBeInTheDocument();
	});

	it("uses the column index as key when col.field is an empty string", () => {
		// Covers the `col.field || i` right-side branch in both <th> and <td>.
		const rec: ListRecord[] = [
			makeRecord("1", { name: { value: "Alice", displayValue: "Alice" } }),
		];
		render(
			<NowList
				records={rec}
				columns={[
					{ field: "", render: () => <span data-testid="custom-cell" /> },
				]}
			/>,
		);
		expect(screen.getByTestId("custom-cell")).toBeInTheDocument();
	});

	it("falls back to the row index as key when the record has no sysId", () => {
		// Covers the `?? rowIndex` branch in the <tr> key expression.
		const rec = [
			{ fields: { name: { value: "Alice", displayValue: "Alice" } } },
		] as unknown as ListRecord[];
		render(<NowList records={rec} columns={[{ field: "name" }]} />);
		expect(screen.getByText("Alice")).toBeInTheDocument();
	});

	it("does not call onRowClick for non-activation key presses", () => {
		// Covers the false-false branch of `e.key === "Enter" || e.key === " "`.
		const onRowClick = vi.fn();
		render(<NowList records={records} onRowClick={onRowClick} />);
		const rows = screen.getAllByRole("row");
		fireEvent.keyDown(rows[1], { key: "Tab" });
		expect(onRowClick).not.toHaveBeenCalled();
	});

	it("excludes sys_id from inferred columns", () => {
		const recWithSysId: ListRecord[] = [
			{
				sysId: "abc",
				fields: {
					sys_id: { value: "abc", displayValue: "abc" },
					name: { value: "Alice", displayValue: "Alice" },
				},
			},
		];
		render(<NowList records={recWithSysId} />);
		expect(screen.queryByRole("columnheader", { name: "sys_id" })).toBeNull();
		expect(
			screen.getByRole("columnheader", { name: "name" }),
		).toBeInTheDocument();
	});

	it("returns empty table header when records is empty and columns absent", () => {
		render(<NowList records={[]} />);
		// empty state renders status div, not table
		expect(screen.queryByRole("table")).toBeNull();
	});

	it("sets data-reference on cells that have a link value", () => {
		const refRecords: ListRecord[] = [
			{
				sysId: "1",
				fields: {
					caller: { value: "sys123", displayValue: "Alice", link: "sys123" },
				},
			},
		];
		const { container } = render(
			<NowList records={refRecords} columns={[{ field: "caller" }]} />,
		);
		expect(
			container.querySelector('[data-reference="true"]'),
		).toBeInTheDocument();
	});
});

/* ─── table mode ─── */

describe("NowList — table mode", () => {
	it("shows loading status on first load (records is null)", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: null }),
		);
		render(<NowList table="incident" />);
		expect(screen.getByText(/loading/i)).toBeInTheDocument();
	});

	it("shows error status when error is set", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: null, error: "Network failure" }),
		);
		render(<NowList table="incident" />);
		expect(screen.getByText(/Network failure/)).toBeInTheDocument();
	});

	it("renders records returned by useGlideList", () => {
		const records = [
			makeRecord("1", { number: { value: "INC001", displayValue: "INC001" } }),
		];
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				columns: [
					{
						name: "number",
						label: "Number",
						internalType: "string",
						sortable: true,
					},
				],
			}),
		);
		render(<NowList table="incident" columns={[{ field: "number" }]} />);
		expect(screen.getByText("INC001")).toBeInTheDocument();
	});

	it("derives columns from layout when no columns prop is given", () => {
		const records = [
			makeRecord("1", { number: { value: "INC001", displayValue: "INC001" } }),
		];
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				columns: [
					{
						name: "number",
						label: "Number",
						internalType: "string",
						sortable: true,
					},
				],
			}),
		);
		render(<NowList table="incident" />);
		expect(
			screen.getByRole("columnheader", { name: "Number" }),
		).toBeInTheDocument();
	});

	it("passes table, query, limit, offset to useGlideList", () => {
		render(
			<NowList
				table="incident"
				query="active=true"
				defaultLimit={25}
				columns={[{ field: "number" }]}
			/>,
		);
		expect(vi.mocked(useGlideList)).toHaveBeenCalledWith(
			"incident",
			expect.objectContaining({ query: "active=true", limit: 25 }),
		);
	});

	it("renders a pager when paginated (default)", () => {
		const records = [
			makeRecord("1", { number: { value: "INC001", displayValue: "INC001" } }),
		];
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 100 }),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "number" }]}
				defaultLimit={10}
			/>,
		);
		expect(
			screen.getByRole("navigation", { name: /pagination/i }),
		).toBeInTheDocument();
	});

	it("sets data-loading and aria-busy on the root element during a background refetch", () => {
		// loading=true with non-null records reaches ListView with loading=true,
		// covering the `loading || undefined` TRUE branch on data-loading/aria-busy.
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: [], loading: true }),
		);
		const { container } = render(
			<NowList table="t" columns={[{ field: "id" }]} />,
		);
		expect(container.querySelector(".ds-list")).toHaveAttribute("data-loading");
		expect(container.querySelector(".ds-list")).toHaveAttribute("aria-busy");
	});

	it("omits pager when paginated is false", () => {
		const records = [
			makeRecord("1", { number: { value: "INC001", displayValue: "INC001" } }),
		];
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 100 }),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "number" }]}
				paginated={false}
			/>,
		);
		expect(
			screen.queryByRole("navigation", { name: /pagination/i }),
		).toBeNull();
	});

	describe("sorting", () => {
		const records = [
			makeRecord("1", { number: { value: "INC001", displayValue: "INC001" } }),
		];

		it("renders sort buttons for sortable columns", () => {
			vi.mocked(useGlideList).mockReturnValue(
				makeUseGlideListResult({
					records,
					columns: [
						{
							name: "number",
							label: "Number",
							internalType: "string",
							sortable: true,
						},
					],
				}),
			);
			render(
				<NowList
					table="incident"
					columns={[{ field: "number", label: "Number" }]}
				/>,
			);
			expect(
				screen.getByRole("button", { name: /number/i }),
			).toBeInTheDocument();
		});

		it("clicking a sort button triggers a refetch with the new sort", () => {
			vi.mocked(useGlideList).mockReturnValue(
				makeUseGlideListResult({
					records,
					columns: [
						{
							name: "number",
							label: "Number",
							internalType: "string",
							sortable: true,
						},
					],
				}),
			);
			render(
				<NowList
					table="incident"
					columns={[{ field: "number", label: "Number" }]}
				/>,
			);
			fireEvent.click(screen.getByRole("button", { name: /number/i }));
			expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
				"incident",
				expect.objectContaining({ orderBy: "number", orderDir: "asc" }),
			);
		});

		it("cycles sort asc → desc → null (server default) on repeated clicks", () => {
			vi.mocked(useGlideList).mockReturnValue(
				makeUseGlideListResult({
					records,
					columns: [
						{
							name: "number",
							label: "Number",
							internalType: "string",
							sortable: true,
						},
					],
				}),
			);
			render(
				<NowList
					table="incident"
					columns={[{ field: "number", label: "Number" }]}
				/>,
			);
			const btn = screen.getByRole("button", { name: /number/i });
			fireEvent.click(btn); // → asc
			fireEvent.click(btn); // → desc
			fireEvent.click(btn); // → null (reset to server default)
			expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
				"incident",
				expect.objectContaining({ orderBy: undefined, orderDir: undefined }),
			);
		});
	});
});

/* ─── Pager ─── */

describe("NowList — Pager", () => {
	const buildRecords = (n: number): ListRecord[] =>
		Array.from({ length: n }, (_, i) =>
			makeRecord(String(i), {
				id: { value: String(i), displayValue: String(i) },
			}),
		);

	it("shows 'Showing X-Y of Z' when total is known", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: 55 }),
		);
		render(<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />);
		expect(screen.getByText(/Showing 1-10 of 55/)).toBeInTheDocument();
	});

	it("disables previous/first-page buttons on first page", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: 30 }),
		);
		render(<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />);
		expect(screen.getByRole("button", { name: /first page/i })).toBeDisabled();
		expect(
			screen.getByRole("button", { name: /previous page/i }),
		).toBeDisabled();
	});

	it("enables next-page button when more pages exist", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: 30 }),
		);
		render(<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />);
		expect(
			screen.getByRole("button", { name: /next page/i }),
		).not.toBeDisabled();
	});

	it("navigates to the next page when next-page is clicked", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: 30 }),
		);
		render(<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />);
		fireEvent.click(screen.getByRole("button", { name: /next page/i }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"t",
			expect.objectContaining({ offset: 10 }),
		);
	});

	it("navigates to the last page when last-page is clicked", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: 30 }),
		);
		render(<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />);
		fireEvent.click(screen.getByRole("button", { name: /last page/i }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"t",
			expect.objectContaining({ offset: 20 }),
		);
	});

	it("renders ellipsis gaps for large page counts", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: 200 }),
		);
		const { container } = render(
			<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />,
		);
		expect(container.querySelector(".ds-list__gap")).toBeInTheDocument();
	});

	it("marks the current page button with aria-current=page", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: 30 }),
		);
		render(<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />);
		// Page 1 is current at offset=0 (0-based page 0 → button shows "1")
		expect(screen.getByRole("button", { name: "1" })).toHaveAttribute(
			"aria-current",
			"page",
		);
		// Page 2 button should not have aria-current
		expect(screen.getByRole("button", { name: "2" })).not.toHaveAttribute(
			"aria-current",
		);
	});

	it("shows Showing X-Y without of-total when total is unknown", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: undefined }),
		);
		render(<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />);
		expect(screen.getByText(/Showing 1-10$/)).toBeInTheDocument();
	});

	it("omits the last-page button when total is unknown", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: undefined }),
		);
		render(<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />);
		expect(screen.queryByRole("button", { name: /last page/i })).toBeNull();
	});

	it("shows Showing 0-0 when there are no records", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: [], total: 0 }),
		);
		render(<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />);
		expect(screen.getByText(/Showing 0-0/)).toBeInTheDocument();
	});

	it("navigates to the first page when first-page is clicked after advancing to page 2", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: 30 }),
		);
		render(<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />);
		// advance to page 2 so first/prev buttons become enabled
		fireEvent.click(screen.getByRole("button", { name: /next page/i }));
		fireEvent.click(screen.getByRole("button", { name: /first page/i }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"t",
			expect.objectContaining({ offset: 0 }),
		);
	});

	it("navigates to the previous page when previous-page is clicked from page 2", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: 30 }),
		);
		render(<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />);
		fireEvent.click(screen.getByRole("button", { name: /next page/i }));
		fireEvent.click(screen.getByRole("button", { name: /previous page/i }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"t",
			expect.objectContaining({ offset: 0 }),
		);
	});

	it("navigates to a specific page when a numbered page button is clicked", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: 30 }),
		);
		render(<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />);
		// total=30, pageSize=10 → 3 pages → buttons show "1", "2", "3"
		// clicking "2" → goToPage(1) → offset = 1 * 10 = 10
		fireEvent.click(screen.getByRole("button", { name: "2" }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"t",
			expect.objectContaining({ offset: 10 }),
		);
	});

	it("shows a leading gap but no trailing gap when on the last page of a large set", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: 200 }),
		);
		const { container } = render(
			<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />,
		);
		// Navigate to page 20 (last). With 20 pages and current=19:
		//   lo=18, hi=18 → lo > first+1 is TRUE (leading gap), hi < last-1 is FALSE (no trailing gap).
		fireEvent.click(screen.getByRole("button", { name: /last page/i }));
		expect(container.querySelector(".ds-list__gap")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: /next page/i })).toBeDisabled();
	});

	it("changes the page size when the records-per-page select is used", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: 100 }),
		);
		render(
			<NowList
				table="t"
				columns={[{ field: "id" }]}
				defaultLimit={10}
				pageSizeOptions={[10, 20, 50]}
			/>,
		);
		const trigger = screen.getByRole("combobox", { name: /records per page/i });
		await userEvent.click(trigger);
		await userEvent.click(screen.getByRole("option", { name: "20" }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"t",
			expect.objectContaining({ limit: 20, offset: 0 }),
		);
	});
});
