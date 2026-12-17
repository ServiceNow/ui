import type { ListColumn, ListGroup, ListRecord } from "@servicenow/ui-sdk";
import {
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import { createPortal } from "react-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../hooks/useGlideList", () => ({
	useGlideList: vi.fn(),
}));

vi.mock("@servicenow/ui-sdk", async () => {
	const actual =
		await vi.importActual<typeof import("@servicenow/ui-sdk")>(
			"@servicenow/ui-sdk",
		);
	return {
		...actual,
		fetchListFilterChoiceOptionsBatch: vi.fn(),
		fetchAvailableColumns: vi.fn(),
		lookupReferences: vi.fn(),
		saveListColumns: vi.fn(),
	};
});

import {
	fetchAvailableColumns,
	fetchListFilterChoiceOptionsBatch,
	lookupReferences,
	saveListColumns,
} from "@servicenow/ui-sdk";
import { useGlideList } from "../hooks/useGlideList";
import { NowList } from "./NowList";
import { NowInstanceProvider } from "./unstyled/NowInstanceProvider";
import { NowList as UnstyledNowList } from "./unstyled/NowList";

type UseGlideListReturn = ReturnType<typeof useGlideList>;

function makeUseGlideListResult(
	overrides: Partial<UseGlideListReturn> = {},
): UseGlideListReturn {
	return {
		records: [],
		total: 0,
		columns: [],
		tableLabel: "Incident",
		appliedSort: undefined,
		loading: false,
		error: null,
		reload: vi.fn(),
		...overrides,
	};
}

function makeRecord(
	sysId: string,
	fields: Record<string, { value: string; displayValue: string }>,
): ListRecord {
	return { sysId, fields };
}

/**
 * Asserts a queried element exists before narrowing it to `HTMLElement`, so
 * a selector that stops matching fails with a clear assertion error instead
 * of a null-deref downstream.
 */
function assertElement(el: Element | null | undefined): HTMLElement {
	expect(el).toBeTruthy();
	return el as HTMLElement;
}

beforeEach(() => {
	vi.clearAllMocks();
	vi.mocked(useGlideList).mockReturnValue(makeUseGlideListResult());
	// Default: no real choice options, so filter cells fall back to a text
	// input unless a test explicitly resolves a choice list.
	vi.mocked(fetchListFilterChoiceOptionsBatch).mockResolvedValue({});
	vi.mocked(fetchAvailableColumns).mockResolvedValue([]);
	vi.mocked(lookupReferences).mockResolvedValue([]);
	vi.mocked(saveListColumns).mockResolvedValue(undefined);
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
		render(<NowList records={records} hideFilter />);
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

	it("names the table with the caption", () => {
		render(<NowList records={records} caption="Open Incidents" />);
		expect(
			screen.getByRole("table", { name: "Open Incidents" }),
		).toBeInTheDocument();
	});

	it("leaves the table unlabelled when no caption is given", () => {
		render(<NowList records={records} />);
		expect(screen.getByRole("table")).not.toHaveAttribute("aria-labelledby");
	});

	it("does not render caption text when the caption prop is omitted", () => {
		const { container } = render(<NowList records={records} />);
		expect(container.querySelector(".ds-list__caption-text")).toBeNull();
	});

	it("still shows the caption row's toolbar when no caption prop is given", () => {
		const { container } = render(<NowList records={records} />);
		expect(container.querySelector(".ds-list__caption")).toBeInTheDocument();
		expect(container.querySelector(".ds-list__toolbar")).toBeInTheDocument();
	});

	it("drops the caption row entirely when there's no caption and no actions", () => {
		const { container } = render(
			<NowList records={records} columns={[{ field: "number" }]} hideFilter />,
		);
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
		render(<NowList records={records} onRowClick={onRowClick} hideFilter />);
		const rows = screen.getAllByRole("row");
		// rows[0] is thead, rows[1] is first data row
		fireEvent.click(rows[1]);
		expect(onRowClick).toHaveBeenCalledWith(records[0]);
	});

	it("calls onRowClick via keyboard Enter on a row", () => {
		const onRowClick = vi.fn();
		render(<NowList records={records} onRowClick={onRowClick} hideFilter />);
		const rows = screen.getAllByRole("row");
		fireEvent.keyDown(rows[1], { key: "Enter" });
		expect(onRowClick).toHaveBeenCalledWith(records[0]);
	});

	it("calls onRowClick via keyboard Space on a row", () => {
		const onRowClick = vi.fn();
		render(<NowList records={records} onRowClick={onRowClick} hideFilter />);
		const rows = screen.getAllByRole("row");
		fireEvent.keyDown(rows[1], { key: " " });
		expect(onRowClick).toHaveBeenCalledWith(records[0]);
	});

	describe("controls inside a clickable row", () => {
		const setup = () => {
			const onRowClick = vi.fn();
			const onEdit = vi.fn();
			render(
				<NowList
					records={records}
					onRowClick={onRowClick}
					hideFilter
					columns={[
						{
							field: "actions",
							render: (r) => (
								<>
									<span>{r.fields.number?.displayValue}</span>
									<button type="button" onClick={() => onEdit(r)}>
										Edit
									</button>
								</>
							),
						},
					]}
				/>,
			);
			return { onRowClick, onEdit };
		};

		it("clicking a button in a cell runs the button, not onRowClick", () => {
			const { onRowClick, onEdit } = setup();
			fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]);
			expect(onEdit).toHaveBeenCalledWith(records[0]);
			expect(onRowClick).not.toHaveBeenCalled();
		});

		it("Enter on a focused button in a cell runs the button, not onRowClick", async () => {
			const userEvent = (await import("@testing-library/user-event")).default;
			const { onRowClick, onEdit } = setup();
			screen.getAllByRole("button", { name: "Edit" })[0].focus();
			await userEvent.keyboard("{Enter}");
			expect(onEdit).toHaveBeenCalledWith(records[0]);
			expect(onRowClick).not.toHaveBeenCalled();
		});

		it("clicking portalled content opened from a cell doesn't call onRowClick", () => {
			const onRowClick = vi.fn();
			render(
				<NowList
					records={records}
					onRowClick={onRowClick}
					hideFilter
					columns={[
						{
							field: "actions",
							render: () => createPortal(<p>Dialog text</p>, document.body),
						},
					]}
				/>,
			);
			fireEvent.click(screen.getAllByText("Dialog text")[0]);
			expect(onRowClick).not.toHaveBeenCalled();
		});

		it("clicking non-interactive content in the same cell still calls onRowClick", () => {
			const { onRowClick, onEdit } = setup();
			fireEvent.click(screen.getByText("INC001"));
			expect(onRowClick).toHaveBeenCalledWith(records[0]);
			expect(onEdit).not.toHaveBeenCalled();
		});
	});

	it("does not make rows interactive when onRowClick is absent", () => {
		render(<NowList records={records} />);
		const rows = screen.getAllByRole("row");
		expect(rows[1]).not.toHaveAttribute("tabindex");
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
		render(<NowList records={records} onRowClick={onRowClick} hideFilter />);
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
		const { container } = render(<NowList records={[]} hideFilter />);
		// The table stays so its headers keep saying what the list holds, matching
		// the platform's own list; the empty message occupies a spanning row. With
		// no columns there is nothing to put in a header row, and a `<tr>` needs at
		// least one cell, so the header is dropped rather than left empty.
		expect(screen.getByRole("table")).toBeInTheDocument();
		expect(screen.getByText("No records.")).toBeInTheDocument();
		expect(container.querySelector("thead")).toBeNull();
	});

	it("keeps the header row when columns are given but there are no records", () => {
		render(
			<NowList
				records={[]}
				columns={[{ field: "name", label: "Name" }]}
				hideFilter
			/>,
		);
		expect(screen.getByRole("table")).toBeInTheDocument();
		expect(
			screen.getByRole("columnheader", { name: "Name" }),
		).toBeInTheDocument();
		expect(screen.getByText("No records.")).toBeInTheDocument();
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

/* ─── typeRenderers ─── */

describe("NowList — typeRenderers", () => {
	const rec: ListRecord[] = [
		makeRecord("1", { active: { value: "true", displayValue: "true" } }),
	];

	it("applies a type-level renderer to every column of that internalType", () => {
		render(
			<NowList
				records={rec}
				columns={[{ field: "active", internalType: "boolean" }]}
				typeRenderers={{
					boolean: (record) => (
						<span data-testid="bool-cell">
							{record.fields.active?.value === "true" ? "Yes" : "No"}
						</span>
					),
				}}
			/>,
		);
		expect(screen.getByTestId("bool-cell")).toHaveTextContent("Yes");
	});

	it("lets a column-level render win over a type-level renderer for the same column", () => {
		render(
			<NowList
				records={rec}
				columns={[
					{
						field: "active",
						internalType: "boolean",
						render: () => <span data-testid="column-cell" />,
					},
				]}
				typeRenderers={{
					boolean: () => <span data-testid="type-cell" />,
				}}
			/>,
		);
		expect(screen.getByTestId("column-cell")).toBeInTheDocument();
		expect(screen.queryByTestId("type-cell")).not.toBeInTheDocument();
	});

	it("does not apply a type-level renderer to a column of a different internalType", () => {
		render(
			<NowList
				records={rec}
				columns={[{ field: "active", internalType: "string" }]}
				typeRenderers={{
					boolean: () => <span data-testid="bool-cell" />,
				}}
			/>,
		);
		expect(screen.queryByTestId("bool-cell")).not.toBeInTheDocument();
		expect(screen.getByText("true")).toBeInTheDocument();
	});

	it("does not mark a type-rendered reference cell as data-reference", () => {
		const refRecords: ListRecord[] = [
			{
				sysId: "1",
				fields: {
					caller: { value: "sys123", displayValue: "Alice", link: "sys123" },
				},
			},
		];
		const { container } = render(
			<NowList
				records={refRecords}
				columns={[{ field: "caller", internalType: "reference" }]}
				typeRenderers={{
					reference: () => <span data-testid="ref-cell" />,
				}}
			/>,
		);
		expect(screen.getByTestId("ref-cell")).toBeInTheDocument();
		expect(container.querySelector('[data-reference="true"]')).toBeNull();
	});
});

/* ─── table mode ─── */

describe("NowList — table mode", () => {
	it("shows a skeleton table sized to the columns and page on first load", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: null }),
		);
		const { container } = render(
			<NowList
				table="incident"
				caption="Incidents"
				columns={[{ field: "number" }, { field: "short_description" }]}
				defaultLimit={5}
			/>,
		);
		const table = container.querySelector(".ds-list__table");
		expect(table).toHaveAttribute("aria-hidden", "true");
		expect(table?.querySelectorAll("thead th")).toHaveLength(2);
		expect(table?.querySelectorAll("tbody tr")).toHaveLength(5);
		expect(table?.querySelectorAll("tbody td .ds-skeleton")).toHaveLength(10);
		expect(screen.getByText("Incidents")).toBeInTheDocument();
		expect(container.querySelector(".ds-list")).toHaveAttribute(
			"aria-busy",
			"true",
		);
		expect(container.querySelector(".ds-list__sr-status")).toHaveTextContent(
			"Loading…",
		);
	});

	it("renders the skeleton when Array.from ignores its map function, as Prototype.js does", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: null }),
		);
		const spy = vi
			.spyOn(Array, "from")
			.mockImplementation((items: ArrayLike<unknown>) =>
				Array.prototype.slice.call(items),
			);
		const { container } = render(<NowList table="incident" />);
		spy.mockRestore();
		expect(container.querySelectorAll("tbody td .ds-skeleton")).toHaveLength(
			40,
		);
	});

	it("defaults the skeleton to 4 columns and at most 10 rows", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: null }),
		);
		const { container } = render(<NowList table="incident" />);
		expect(container.querySelectorAll("thead th")).toHaveLength(4);
		expect(container.querySelectorAll("tbody tr")).toHaveLength(10);
	});

	it("shows error status when error is set", () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: null, error: "Network failure" }),
		);
		render(<NowList table="incident" />);
		expect(screen.getByText("Couldn't load this list.")).toBeInTheDocument();
		// The raw failure is diagnostic, so it never reaches the page.
		expect(screen.queryByText(/Network failure/)).toBeNull();
		log.mockRestore();
	});

	it("logs the raw failure when no onError handler is attached", () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: null, error: "Network failure" }),
		);
		render(<NowList table="incident" />);
		// Nothing renders it any more, so dropping it silently would lose it.
		expect(log).toHaveBeenCalledWith(
			expect.stringContaining("Network failure"),
		);
		log.mockRestore();
	});

	it("passes the raw failure to onError instead of logging it", () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		const onError = vi.fn();
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: null, error: "Network failure" }),
		);
		render(<NowList table="incident" onError={onError} />);
		expect(onError).toHaveBeenCalledTimes(1);
		expect(onError.mock.calls[0][0]).toMatchObject({
			table: "incident",
			error: "Network failure",
		});
		expect(log).not.toHaveBeenCalled();
		log.mockRestore();
	});

	it("suppresses its own banner when onError calls preventDefault", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: null, error: "Network failure" }),
		);
		render(
			<NowList
				table="incident"
				caption="Live incidents"
				onError={(event) => event.preventDefault()}
			/>,
		);
		expect(screen.queryByText("Couldn't load this list.")).toBeNull();
		// The caption stays, so the list still identifies itself.
		expect(screen.getByText("Live incidents")).toBeInTheDocument();
	});

	it("uses errorMessage in place of the default copy", () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: null, error: "Network failure" }),
		);
		render(
			<NowList table="incident" errorMessage="Incidents are unavailable." />,
		);
		expect(screen.getByText("Incidents are unavailable.")).toBeInTheDocument();
		expect(screen.queryByText("Couldn't load this list.")).toBeNull();
		log.mockRestore();
	});

	it("keeps the caption in the error state so the failing list is identifiable", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: null, error: "Network failure" }),
		);
		render(<NowList table="incident" caption="Live incidents" />);
		expect(screen.getByText("Live incidents")).toBeInTheDocument();
	});

	it("announces the error through role=alert, not the polite live region", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: null, error: "Network failure" }),
		);
		const { container } = render(<NowList table="incident" />);
		expect(screen.getByRole("alert")).toHaveTextContent(
			"Couldn't load this list.",
		);
		// Duplicating it politely would announce the same failure twice.
		expect(container.querySelector(".ds-list__sr-status")).toHaveTextContent(
			"",
		);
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

	it("renders a pager by default", () => {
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

	it("sets data-loading and aria-busy on the root element during a background reload", () => {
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

	it("shows a progress bar during a background reload", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: [], loading: true }),
		);
		const { container } = render(
			<NowList table="t" columns={[{ field: "id" }]} />,
		);
		expect(container.querySelector(".ds-list__progress")).toHaveAttribute(
			"aria-hidden",
			"true",
		);
	});

	it("shows no progress bar once loaded", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: [] }),
		);
		const { container } = render(
			<NowList table="t" columns={[{ field: "id" }]} />,
		);
		expect(container.querySelector(".ds-list__progress")).toBeNull();
	});

	it("omits pager when hidePagination is set", () => {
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
				hidePagination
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
				screen.getByRole("button", { name: /^number/i }),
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
			fireEvent.click(screen.getByRole("button", { name: /^number/i }));
			expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
				"incident",
				expect.objectContaining({ orderBy: "number", orderDir: "asc" }),
			);
		});

		it("toggles asc → desc → asc on repeated clicks, never resetting to the server default", () => {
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
					// A default matching the first explicit toggle's direction
					// (desc) previously caused the reset-to-default step to look
					// like a no-op click; there's no such step to collide anymore.
					appliedSort: { field: "number", dir: "desc" },
				}),
			);
			render(
				<NowList
					table="incident"
					columns={[{ field: "number", label: "Number" }]}
				/>,
			);
			const btn = screen.getByRole("button", { name: /^number/i });

			fireEvent.click(btn); // → asc, regardless of the default's direction
			expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
				"incident",
				expect.objectContaining({ orderBy: "number", orderDir: "asc" }),
			);
			fireEvent.click(btn); // → desc
			expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
				"incident",
				expect.objectContaining({ orderBy: "number", orderDir: "desc" }),
			);
			fireEvent.click(btn); // → asc again, not stuck
			expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
				"incident",
				expect.objectContaining({ orderBy: "number", orderDir: "asc" }),
			);
		});

		it("switching to a different column's sort starts it ascending", () => {
			vi.mocked(useGlideList).mockReturnValue(
				makeUseGlideListResult({
					records: [
						makeRecord("1", {
							number: { value: "INC001", displayValue: "INC001" },
							opened: { value: "2024-01-01", displayValue: "2024-01-01" },
						}),
					],
					columns: [
						{
							name: "number",
							label: "Number",
							internalType: "string",
							sortable: true,
						},
						{
							name: "opened",
							label: "Opened",
							internalType: "glide_date_time",
							sortable: true,
						},
					],
				}),
			);
			render(
				<NowList
					table="incident"
					columns={[
						{ field: "number", label: "Number" },
						{ field: "opened", label: "Opened" },
					]}
				/>,
			);
			fireEvent.click(screen.getByRole("button", { name: /^number/i }));
			fireEvent.click(screen.getByRole("button", { name: /^number/i })); // → desc
			fireEvent.click(screen.getByRole("button", { name: /^opened/i }));
			expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
				"incident",
				expect.objectContaining({ orderBy: "opened", orderDir: "asc" }),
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

	it("announces the row count through a live region that survives loading", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: null }),
		);
		const { container, rerender } = render(
			<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />,
		);
		const live = container.querySelector(".ds-list__sr-status");
		expect(live).toHaveAttribute("aria-live", "polite");
		expect(live).toHaveTextContent("Loading…");

		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: 30 }),
		);
		rerender(
			<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />,
		);
		// Same DOM node, new text — that is what makes the change announce.
		expect(container.querySelector(".ds-list__sr-status")).toBe(live);
		expect(live).toHaveTextContent("10 of 30 records");
	});

	it("announces a count rather than repeating emptyMessage", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: [], total: 0 }),
		);
		const { container } = render(
			<NowList
				table="t"
				columns={[{ field: "id" }]}
				emptyMessage="Nothing registered yet"
			/>,
		);
		expect(container.querySelector(".ds-list__sr-status")).toHaveTextContent(
			"0 records",
		);
		// The message itself stays single-sourced in the visible cell.
		expect(screen.getByText("Nothing registered yet")).toBeInTheDocument();
	});

	it("hides the pager controls when there is nothing to page through", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: [], total: 0 }),
		);
		render(<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />);
		expect(screen.queryByRole("navigation", { name: "Pagination" })).toBeNull();
		expect(
			screen.queryByRole("combobox", { name: /records per page/i }),
		).toBeNull();
	});

	it("keeps the pager controls when the page is empty but the list is not", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: [], total: 30 }),
		);
		render(<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />);
		expect(
			screen.getByRole("navigation", { name: "Pagination" }),
		).toBeInTheDocument();
	});

	it("keeps the pager controls after paging past the end of a now-empty list", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: buildRecords(10), total: 30 }),
		);
		const { rerender } = render(
			<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />,
		);
		fireEvent.click(screen.getByRole("button", { name: /next page/i }));
		// The list empties out from under the user while they sit on page 2; the
		// controls have to stay or there is no way back to page 1.
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: [], total: 0 }),
		);
		rerender(
			<NowList table="t" columns={[{ field: "id" }]} defaultLimit={10} />,
		);
		expect(
			screen.getByRole("navigation", { name: "Pagination" }),
		).toBeInTheDocument();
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

/* ─── data mode grouping (client-side) ─── */

describe("NowList — data mode grouping", () => {
	const records: ListRecord[] = [
		makeRecord("1", {
			number: { value: "INC001", displayValue: "INC001" },
			state: { value: "1", displayValue: "New" },
		}),
		makeRecord("2", {
			number: { value: "INC002", displayValue: "INC002" },
			state: { value: "2", displayValue: "In Progress" },
		}),
		makeRecord("3", {
			number: { value: "INC003", displayValue: "INC003" },
			state: { value: "1", displayValue: "New" },
		}),
	];

	it("renders one collapsible header per distinct group value", () => {
		render(<NowList records={records} defaultGroupBy="state" />);
		expect(screen.getByRole("button", { name: /New/ })).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: /In Progress/ }),
		).toBeInTheDocument();
	});

	it("shows each group's record count", () => {
		render(
			<NowList
				records={records}
				columns={[{ field: "number" }]}
				defaultGroupBy="state"
			/>,
		);
		// "New" has 2 records, "In Progress" has 1.
		const newGroup = screen.getByRole("button", { name: /New/ });
		expect(newGroup).toHaveTextContent("2");
		const inProgress = screen.getByRole("button", { name: /In Progress/ });
		expect(inProgress).toHaveTextContent("1");
	});

	it("keeps group rows collapsed by default (cells hidden)", () => {
		render(<NowList records={records} defaultGroupBy="state" />);
		expect(screen.queryByText("INC001")).toBeNull();
		expect(screen.queryByText("INC002")).toBeNull();
	});

	it("expands a group's rows when its header is clicked", () => {
		render(<NowList records={records} defaultGroupBy="state" />);
		fireEvent.click(screen.getByRole("button", { name: /New/ }));
		// Both "New" records become visible; the "In Progress" row stays hidden.
		expect(screen.getByText("INC001")).toBeInTheDocument();
		expect(screen.getByText("INC003")).toBeInTheDocument();
		expect(screen.queryByText("INC002")).toBeNull();
	});

	it("collapses an expanded group when its header is clicked again", () => {
		render(<NowList records={records} defaultGroupBy="state" />);
		const newGroup = screen.getByRole("button", { name: /New/ });
		fireEvent.click(newGroup);
		expect(screen.getByText("INC001")).toBeInTheDocument();
		fireEvent.click(newGroup);
		expect(screen.queryByText("INC001")).toBeNull();
	});

	it("falls back to the raw value for a group label when no display value exists", () => {
		const noDisplay: ListRecord[] = [
			makeRecord("1", {
				number: { value: "INC001", displayValue: "INC001" },
				state: { value: "open", displayValue: "" },
			}),
		];
		render(<NowList records={noDisplay} defaultGroupBy="state" />);
		expect(screen.getByRole("button", { name: /open/ })).toBeInTheDocument();
	});

	it("labels a blank group value as (empty)", () => {
		const withBlank: ListRecord[] = [
			makeRecord("1", { number: { value: "INC001", displayValue: "INC001" } }),
		];
		render(<NowList records={withBlank} defaultGroupBy="state" />);
		expect(
			screen.getByRole("button", { name: /\(empty\)/ }),
		).toBeInTheDocument();
	});

	it("expands every group via the expand-all control, then collapses them", () => {
		render(<NowList records={records} defaultGroupBy="state" />);
		const expandAll = screen.getByRole("button", {
			name: /expand all groups/i,
		});
		fireEvent.click(expandAll);
		expect(screen.getByText("INC001")).toBeInTheDocument();
		expect(screen.getByText("INC002")).toBeInTheDocument();
		// The control now collapses all.
		fireEvent.click(
			screen.getByRole("button", { name: /collapse all groups/i }),
		);
		expect(screen.queryByText("INC001")).toBeNull();
	});

	it("resets expanded groups to collapsed when the grouped field changes", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		const { container } = render(
			<NowList
				records={records}
				columns={[{ field: "state" }, { field: "number" }]}
				defaultGroupBy="state"
			/>,
		);
		// Expand the "New" group — its data rows render.
		fireEvent.click(screen.getByRole("button", { name: /New/ }));
		expect(container.querySelectorAll(".ds-list__row").length).toBeGreaterThan(
			0,
		);
		// Re-group by another field via its header menu. The expanded set resets,
		// so the new grouping starts fully collapsed (no data rows rendered).
		await userEvent.click(
			screen.getAllByRole("button", { name: /column options/i })[1],
		);
		await userEvent.click(screen.getByRole("menuitem", { name: /group by/i }));
		expect(container.querySelectorAll(".ds-list__row")).toHaveLength(0);
	});

	it("names each column menu button after its column", () => {
		render(
			<NowList
				records={records}
				columns={[
					{ field: "state", label: "State" },
					{ field: "number" },
					{ field: "priority", label: <em>Priority</em> },
				]}
			/>,
		);
		const names = screen
			.getAllByRole("button", { name: /^column options/i })
			.map((button) => button.getAttribute("aria-label"));
		expect(names).toEqual([
			"Column options for State",
			"Column options for number",
			"Column options for priority",
		]);
	});

	it("groups by a column from its header menu", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		render(<NowList records={records} columns={[{ field: "state" }]} />);
		// Ungrouped to start: header menu offers "Group by".
		await userEvent.click(
			screen.getByRole("button", { name: /column options/i }),
		);
		await userEvent.click(screen.getByRole("menuitem", { name: /group by/i }));
		// Now grouped: the "New" group header appears.
		expect(screen.getByRole("button", { name: /New/ })).toBeInTheDocument();
	});

	it("removes grouping from the active column's header menu", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		render(
			<NowList
				records={records}
				columns={[{ field: "state" }]}
				defaultGroupBy="state"
			/>,
		);
		await userEvent.click(
			screen.getByRole("button", { name: /column options/i }),
		);
		await userEvent.click(
			screen.getByRole("menuitem", { name: /ungroup by/i }),
		);
		// Grouping cleared: the group header is gone, plain rows return (both
		// records whose state is "New" render as cells).
		expect(screen.queryByRole("button", { name: /New/ })).toBeNull();
		expect(screen.getAllByText("New")).toHaveLength(2);
	});

	it("omits the group-by menu for a column marked groupable: false", () => {
		render(
			<NowList
				records={records}
				columns={[{ field: "state", groupable: false }]}
			/>,
		);
		expect(
			screen.queryByRole("button", { name: /column options/i }),
		).toBeNull();
	});
});

/* ─── table mode grouping (server-side) ─── */

describe("NowList — table mode grouping", () => {
	const makeGroup = (
		value: string,
		label: string,
		count: number,
	): ListGroup => ({
		value,
		label,
		field: "priority",
		count,
		records: [
			makeRecord(`${value}-1`, {
				number: { value: `INC-${value}`, displayValue: `INC-${value}` },
				priority: { value, displayValue: label },
			}),
		],
	});

	it("renders server group buckets with their true totals", () => {
		const groups = [makeGroup("1", "Critical", 42), makeGroup("2", "High", 17)];
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records: groups.flatMap((g) => g.records),
				groups,
				groupCount: 2,
			}),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "number" }]}
				defaultGroupBy="priority"
			/>,
		);
		const critical = screen.getByRole("button", { name: /Critical/ });
		expect(critical).toHaveTextContent("42");
		expect(screen.getByRole("button", { name: /High/ })).toHaveTextContent(
			"17",
		);
	});

	it("starts grouped by the GROUPBY in query", () => {
		render(<NowList table="incident" query="active=true^GROUPBYstate" />);
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ groupBy: "state" }),
		);
	});

	it("prefers defaultGroupBy over a GROUPBY in query", () => {
		render(
			<NowList
				table="incident"
				query="active=true^GROUPBYstate"
				defaultGroupBy="priority"
			/>,
		);
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ groupBy: "priority" }),
		);
	});

	it.each([
		["active=true^GROUPBYstate", "active=true^GROUPBYpriority", "priority"],
		["active=true", "active=true^GROUPBYstate", "state"],
		["active=true^GROUPBYstate", "active=true", undefined],
	])("follows the GROUPBY when query changes from %s to %s", (from, to, groupBy) => {
		const { rerender } = render(<NowList table="incident" query={from} />);
		rerender(<NowList table="incident" query={to} />);
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ groupBy }),
		);
	});

	it("keeps defaultGroupBy when query changes", () => {
		const { rerender } = render(
			<NowList
				table="incident"
				query="active=true^GROUPBYstate"
				defaultGroupBy="priority"
			/>,
		);
		rerender(
			<NowList
				table="incident"
				query="active=true^GROUPBYimpact"
				defaultGroupBy="priority"
			/>,
		);
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ groupBy: "priority" }),
		);
	});

	it.each([
		["priority", undefined, "priority"],
		[undefined, "priority", "impact"],
	])("reads defaultGroupBy on mount only (%s, then %s)", (first, second, groupBy) => {
		const { rerender } = render(
			<NowList
				table="incident"
				query="active=true^GROUPBYstate"
				defaultGroupBy={first}
			/>,
		);
		rerender(
			<NowList
				table="incident"
				query="active=true^GROUPBYimpact"
				defaultGroupBy={second}
			/>,
		);
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ groupBy }),
		);
	});

	it("keeps a group picked from a column menu when query changes", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		const { rerender } = render(
			<NowList
				table="incident"
				columns={[{ field: "priority" }]}
				query="active=true^GROUPBYstate"
			/>,
		);
		await userEvent.click(
			screen.getByRole("button", { name: /column options/i }),
		);
		await userEvent.click(screen.getByRole("menuitem", { name: /group by/i }));
		rerender(
			<NowList
				table="incident"
				columns={[{ field: "priority" }]}
				query="active=true^GROUPBYimpact"
			/>,
		);
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ groupBy: "priority" }),
		);
	});

	it("labels a blank server group value as (empty)", () => {
		const blank: ListGroup = {
			value: "",
			label: "",
			field: "priority",
			count: 3,
			records: [
				makeRecord("x", {
					number: { value: "INC-X", displayValue: "INC-X" },
				}),
			],
		};
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records: blank.records,
				groups: [blank],
				groupCount: 1,
			}),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "number" }]}
				defaultGroupBy="priority"
			/>,
		);
		expect(
			screen.getByRole("button", { name: /\(empty\)/ }),
		).toBeInTheDocument();
	});

	it("counts groups (not records) in the pager footer", () => {
		const groups = [makeGroup("1", "Critical", 42), makeGroup("2", "High", 17)];
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records: groups.flatMap((g) => g.records),
				groups,
				groupCount: 5,
			}),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "number" }]}
				defaultGroupBy="priority"
			/>,
		);
		expect(screen.getByText(/of 5 groups/)).toBeInTheDocument();
	});

	it("labels the page-size selector as rows-per-group while grouped", () => {
		const groups = [makeGroup("1", "Critical", 42)];
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records: groups.flatMap((g) => g.records),
				groups,
				groupCount: 1,
			}),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "number" }]}
				defaultGroupBy="priority"
			/>,
		);
		expect(
			screen.getByRole("combobox", { name: /rows per group/i }),
		).toBeInTheDocument();
	});

	it("paginates by the learned group window when more groups exist than fit a page", () => {
		const groups = [makeGroup("1", "Critical", 42), makeGroup("2", "High", 17)];
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records: groups.flatMap((g) => g.records),
				groups,
				// groupCount (5) > groups.length (2) → window of 2 is learned,
				// so the pager steps by 2 groups per page.
				groupCount: 5,
			}),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "number" }]}
				defaultGroupBy="priority"
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: /next page/i }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ offset: 2 }),
		);
	});

	it("re-fetches grouped and resets to the first page when grouping from a header menu", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records: [
					makeRecord("1", {
						priority: { value: "1", displayValue: "Critical" },
					}),
				],
				columns: [
					{
						name: "priority",
						label: "Priority",
						internalType: "string",
						sortable: true,
						groupable: true,
					},
				],
			}),
		);
		render(<NowList table="incident" columns={[{ field: "priority" }]} />);
		await userEvent.click(
			screen.getByRole("button", { name: /column options/i }),
		);
		await userEvent.click(screen.getByRole("menuitem", { name: /group by/i }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ groupBy: "priority", offset: 0 }),
		);
	});
});

/* ─── data mode filtering ─── */

describe("NowList — data mode filtering", () => {
	const records: ListRecord[] = [
		makeRecord("1", {
			number: { value: "INC001", displayValue: "INC001" },
			short_description: {
				value: "Email server down",
				displayValue: "Email server down",
			},
		}),
		makeRecord("2", {
			number: { value: "INC002", displayValue: "INC002" },
			short_description: {
				value: "Printer offline",
				displayValue: "Printer offline",
			},
		}),
	];

	it("shows the show/hide filters toolbar button by default", () => {
		render(<NowList records={records} columns={[{ field: "number" }]} />);
		expect(
			screen.getByRole("button", { name: /hide filters/i }),
		).toBeInTheDocument();
	});

	it("drops the filter UI entirely when hideFilter is set", () => {
		render(
			<NowList
				records={records}
				columns={[{ field: "short_description", label: "Short description" }]}
				hideFilter
			/>,
		);
		expect(
			screen.queryByRole("button", { name: /show filters|hide filters/i }),
		).toBeNull();
		expect(
			screen.queryByRole("combobox", {
				name: /filter operator for short description/i,
			}),
		).toBeNull();
	});

	it("shows the filter row by default and hides it via the toolbar button", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		render(
			<NowList
				records={records}
				columns={[{ field: "short_description", label: "Short description" }]}
			/>,
		);
		// Visible by default…
		expect(
			screen.getByRole("combobox", {
				name: /filter operator for short description/i,
			}),
		).toBeInTheDocument();
		// …and the toolbar button hides it.
		await userEvent.click(
			screen.getByRole("button", { name: /hide filters/i }),
		);
		expect(
			screen.queryByRole("combobox", {
				name: /filter operator for short description/i,
			}),
		).toBeNull();
	});

	it("keeps the filter row mounted but inert while hidden, so it can animate", () => {
		const { container } = render(
			<NowList
				records={records}
				columns={[{ field: "short_description", label: "Short description" }]}
			/>,
		);
		const table = container.querySelector(".ds-list__table");
		const row = container.querySelector(".ds-list__filter-row");
		const gutter = container.querySelector("thead .ds-list__gutter-th");
		expect(table).not.toBeNull();
		expect(row).not.toBeNull();
		expect(gutter).not.toBeNull();
		const input = screen.getByRole("textbox", {
			name: /filter value for short description/i,
		});
		fireEvent.change(input, { target: { value: "email" } });

		fireEvent.click(screen.getByRole("button", { name: /hide filters/i }));
		// Same row, collapsed and unreachable rather than unmounted.
		expect(container.querySelector(".ds-list__filter-row")).toBe(row);
		expect(row).toHaveAttribute("data-state", "closed");
		expect(row).toHaveAttribute("inert");
		expect(row).toHaveAttribute("aria-hidden", "true");
		// The gutter only exists for the filter row here, so it collapses too.
		expect(container.querySelector("thead .ds-list__gutter-th")).toBe(gutter);
		expect(table).toHaveAttribute("data-gutter-collapsed");

		fireEvent.click(screen.getByRole("button", { name: /show filters/i }));
		expect(container.querySelector(".ds-list__filter-row")).toBe(row);
		expect(row).toHaveAttribute("data-state", "open");
		expect(row).not.toHaveAttribute("inert");
		expect(row).not.toHaveAttribute("aria-hidden");
		expect(table).not.toHaveAttribute("data-gutter-collapsed");
		// The same input survives, with its value.
		expect(
			screen.getByRole("textbox", {
				name: /filter value for short description/i,
			}),
		).toBe(input);
		expect(input).toHaveValue("email");
	});

	it("unmounts the filter row and its gutter while hidden in the unstyled build", () => {
		// The unstyled build ships no CSS to collapse the row, so by default it
		// doesn't keep it mounted (`keepFilterRowMounted` defaults to false).
		const { container } = render(
			<UnstyledNowList
				records={records}
				columns={[{ field: "short_description", label: "Short description" }]}
			/>,
		);
		expect(container.querySelector(".ds-list__filter-row")).not.toBeNull();
		expect(container.querySelector(".ds-list__gutter-th")).not.toBeNull();

		fireEvent.click(screen.getByRole("button", { name: /hide filters/i }));
		expect(container.querySelector(".ds-list__filter-row")).toBeNull();
		expect(container.querySelector(".ds-list__gutter-th")).toBeNull();
		expect(container.querySelector(".ds-list__gutter-cell")).toBeNull();
		expect(container.querySelector(".ds-list__table")).not.toHaveAttribute(
			"data-gutter-collapsed",
		);

		fireEvent.click(screen.getByRole("button", { name: /show filters/i }));
		expect(container.querySelector(".ds-list__filter-row")).not.toBeNull();
		expect(container.querySelector(".ds-list__gutter-th")).not.toBeNull();
	});

	it("keeps the filter row mounted in the unstyled build with keepFilterRowMounted", () => {
		const { container } = render(
			<UnstyledNowList
				records={records}
				columns={[{ field: "short_description", label: "Short description" }]}
				keepFilterRowMounted
			/>,
		);
		const row = container.querySelector(".ds-list__filter-row");
		expect(row).not.toBeNull();
		fireEvent.click(screen.getByRole("button", { name: /hide filters/i }));
		expect(container.querySelector(".ds-list__filter-row")).toBe(row);
		expect(row).toHaveAttribute("data-state", "closed");
		expect(row).toHaveAttribute("inert");
		expect(row).toHaveAttribute("aria-hidden", "true");
		expect(container.querySelector(".ds-list__table")).toHaveAttribute(
			"data-gutter-collapsed",
		);
	});

	it("unmounts the filter row in the styled build with keepFilterRowMounted={false}", () => {
		const { container } = render(
			<NowList
				records={records}
				columns={[{ field: "short_description", label: "Short description" }]}
				keepFilterRowMounted={false}
			/>,
		);
		expect(container.querySelector(".ds-list__filter-row")).not.toBeNull();
		fireEvent.click(screen.getByRole("button", { name: /hide filters/i }));
		expect(container.querySelector(".ds-list__filter-row")).toBeNull();
		expect(container.querySelector(".ds-list__gutter-th")).toBeNull();
	});

	it("filters rows client-side as a value is typed (contains by default)", () => {
		render(
			<NowList
				records={records}
				columns={[
					{ field: "number" },
					{ field: "short_description", label: "Short description" },
				]}
			/>,
		);
		fireEvent.change(
			screen.getByRole("textbox", {
				name: /filter value for short description/i,
			}),
			{ target: { value: "email" } },
		);
		expect(screen.getByText("INC001")).toBeInTheDocument();
		expect(screen.queryByText("INC002")).toBeNull();
	});

	it("shows the empty message (not a blank table) when a filter matches nothing", () => {
		render(
			<NowList
				records={records}
				columns={[{ field: "short_description", label: "Short description" }]}
				emptyMessage="No matches"
			/>,
		);
		fireEvent.change(
			screen.getByRole("textbox", {
				name: /filter value for short description/i,
			}),
			{ target: { value: "zzz" } },
		);
		expect(screen.getByText("No matches")).toBeInTheDocument();
		// The header + filter controls stay on screen so the filter can be undone.
		expect(
			screen.getByRole("textbox", {
				name: /filter value for short description/i,
			}),
		).toBeInTheDocument();
	});

	it("restores all rows when a filter is removed", () => {
		render(
			<NowList
				records={records}
				columns={[
					{ field: "number" },
					{ field: "short_description", label: "Short description" },
				]}
			/>,
		);
		const input = screen.getByRole("textbox", {
			name: /filter value for short description/i,
		});
		fireEvent.change(input, { target: { value: "email" } });
		expect(screen.queryByText("INC002")).toBeNull();
		fireEvent.click(
			screen.getByRole("button", {
				name: /clear short description filter/i,
			}),
		);
		expect(screen.getByText("INC002")).toBeInTheDocument();
	});

	it("clears every applied filter at once via Clear all filters", () => {
		render(
			<NowList
				records={records}
				columns={[
					{ field: "number" },
					{ field: "short_description", label: "Short description" },
				]}
			/>,
		);
		expect(
			screen.queryByRole("button", { name: /clear all filters/i }),
		).toBeNull();

		fireEvent.change(
			screen.getByRole("textbox", { name: /filter value for number/i }),
			{ target: { value: "INC001" } },
		);
		fireEvent.change(
			screen.getByRole("textbox", {
				name: /filter value for short description/i,
			}),
			{ target: { value: "email" } },
		);
		expect(screen.queryByText("INC002")).toBeNull();

		fireEvent.click(screen.getByRole("button", { name: /clear all filters/i }));

		expect(screen.getByText("INC002")).toBeInTheDocument();
		expect(
			screen.getByRole("textbox", { name: /filter value for number/i }),
		).toHaveValue("");
		expect(
			screen.getByRole("textbox", {
				name: /filter value for short description/i,
			}),
		).toHaveValue("");
		expect(
			screen.queryByRole("button", { name: /clear all filters/i }),
		).toBeNull();
	});

	it("counts applied filters in the toggle badge", () => {
		render(
			<NowList
				records={records}
				columns={[{ field: "short_description", label: "Short description" }]}
			/>,
		);
		const toggle = screen.getByRole("button", { name: /hide filters/i });
		expect(toggle).not.toHaveTextContent("1");
		fireEvent.change(
			screen.getByRole("textbox", {
				name: /filter value for short description/i,
			}),
			{ target: { value: "email" } },
		);
		expect(toggle).toHaveTextContent("1");
	});

	it("renders an empty filter cell for a column opted out with filterable: false", () => {
		render(
			<NowList
				records={records}
				columns={[
					{ field: "number", label: "Number", filterable: false },
					{ field: "short_description", label: "Short description" },
				]}
			/>,
		);
		expect(
			screen.queryByRole("combobox", { name: /filter operator for number/i }),
		).toBeNull();
		expect(
			screen.getByRole("combobox", {
				name: /filter operator for short description/i,
			}),
		).toBeInTheDocument();
	});
});

/* ─── table mode filtering ─── */

describe("NowList — table mode filtering", () => {
	const records = [
		makeRecord("1", {
			short_description: {
				value: "Email server down",
				displayValue: "Email server down",
			},
		}),
	];
	const columns = [
		{
			name: "short_description",
			label: "Short description",
			internalType: "string",
			sortable: true,
		},
	];

	function renderList() {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 100, columns }),
		);
		render(
			<NowList
				table="incident"
				query="active=true"
				columns={[{ field: "short_description", label: "Short description" }]}
			/>,
		);
	}

	// The filter row is visible by default, so just grab the input.
	function openFilterInput() {
		return screen.getByRole("textbox", {
			name: /filter value for short description/i,
		});
	}

	// The query building now lives in core (see filters.test.ts /
	// buildFilterQuery); the React layer just hands the loader the structured
	// `filters` option (base query stays untouched).
	it("passes the applied filter to the loader as a structured option", () => {
		renderList();
		const input = openFilterInput();
		fireEvent.change(input, { target: { value: "email" } });
		fireEvent.keyDown(input, { key: "Enter" });
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				query: "active=true",
				filters: {
					short_description: { operator: "contains", value: "email" },
				},
			}),
		);
	});

	it("commits the value on Enter", () => {
		renderList();
		const input = openFilterInput();
		fireEvent.change(input, { target: { value: "email" } });
		fireEvent.keyDown(input, { key: "Enter" });
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					short_description: { operator: "contains", value: "email" },
				},
			}),
		);
	});

	it("does not query while typing or on blur, only on Enter", async () => {
		const { act } = await import("@testing-library/react");
		vi.useFakeTimers();
		try {
			renderList();
			const input = openFilterInput();
			fireEvent.change(input, { target: { value: "e" } });
			fireEvent.change(input, { target: { value: "em" } });
			fireEvent.change(input, { target: { value: "ema" } });
			fireEvent.blur(input);
			act(() => {
				vi.advanceTimersByTime(1000);
			});
			expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
				"incident",
				expect.objectContaining({ filters: {} }),
			);
			fireEvent.keyDown(input, { key: "Enter" });
			expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
				"incident",
				expect.objectContaining({
					filters: {
						short_description: { operator: "contains", value: "ema" },
					},
				}),
			);
		} finally {
			vi.useRealTimers();
		}
	});

	it("holds the remove button's place while there is nothing to remove", () => {
		renderList();
		const input = openFilterInput();
		const control = assertElement(input.parentElement);
		expect(
			control.querySelector(".ds-list__filter-remove-slot"),
		).not.toBeNull();
		expect(
			screen.queryByRole("button", { name: /^clear .* filter$/i }),
		).toBeNull();
		fireEvent.change(input, { target: { value: "email" } });
		expect(control.querySelector(".ds-list__filter-remove-slot")).toBeNull();
		expect(
			screen.getByRole("button", {
				name: /clear short description filter/i,
			}),
		).toBeTruthy();
	});

	it("keeps the remove button while an applied value's text is cleared", () => {
		renderList();
		const input = openFilterInput();
		fireEvent.change(input, { target: { value: "email" } });
		fireEvent.keyDown(input, { key: "Enter" });
		fireEvent.change(input, { target: { value: "" } });
		fireEvent.click(
			screen.getByRole("button", {
				name: /clear short description filter/i,
			}),
		);
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ filters: {} }),
		);
	});

	it("doesn't apply the Enter that confirms an input method's text", () => {
		renderList();
		const input = openFilterInput();
		fireEvent.change(input, { target: { value: "メール" } });
		fireEvent.keyDown(input, { key: "Enter", isComposing: true });
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ filters: {} }),
		);
	});

	it("shows a cell action's value in place of text that was not applied", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		renderList();
		const input = openFilterInput();
		fireEvent.change(input, { target: { value: "Email server down" } });
		fireEvent.keyDown(input, { key: "Enter" });
		fireEvent.change(input, { target: { value: "printer" } });
		const cell = assertElement(document.querySelector(".ds-list__cell"));
		await userEvent.click(
			within(cell).getByRole("button", { name: /cell actions/i }),
		);
		await userEvent.click(
			screen.getByRole("menuitem", { name: /show matching/i }),
		);
		expect((openFilterInput() as HTMLInputElement).value).toBe(
			"Email server down",
		);
	});

	it("keeps the remove button for an applied value of only commas", () => {
		renderList();
		const input = openFilterInput();
		fireEvent.change(input, { target: { value: "," } });
		fireEvent.keyDown(input, { key: "Enter" });
		expect(
			screen.getByRole("button", {
				name: /clear short description filter/i,
			}),
		).toBeTruthy();
	});

	it("clears text that was not applied when Clear all filters runs", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				total: 100,
				columns: [
					...columns,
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
				columns={[
					{ field: "short_description", label: "Short description" },
					{ field: "number", label: "Number" },
				]}
			/>,
		);
		const applied = openFilterInput();
		fireEvent.change(applied, { target: { value: "email" } });
		fireEvent.keyDown(applied, { key: "Enter" });
		fireEvent.change(
			screen.getByRole("textbox", { name: /filter value for number/i }),
			{ target: { value: "INC00" } },
		);
		fireEvent.click(screen.getByRole("button", { name: /clear all filters/i }));
		expect(
			(
				screen.getByRole("textbox", {
					name: /filter value for number/i,
				}) as HTMLInputElement
			).value,
		).toBe("");
	});

	it("resets to the first page (offset 0) when a filter changes", () => {
		renderList();
		// Page forward first so offset is non-zero.
		fireEvent.click(screen.getByRole("button", { name: /next page/i }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ offset: expect.any(Number) }),
		);
		const input = openFilterInput();
		fireEvent.change(input, { target: { value: "email" } });
		fireEvent.keyDown(input, { key: "Enter" });
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ offset: 0 }),
		);
	});

	it("clears the filter from the loader options when the filter is removed", () => {
		renderList();
		const input = openFilterInput();
		fireEvent.change(input, { target: { value: "email" } });
		fireEvent.keyDown(input, { key: "Enter" });
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					short_description: { operator: "contains", value: "email" },
				},
			}),
		);
		fireEvent.click(
			screen.getByRole("button", {
				name: /clear short description filter/i,
			}),
		);
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ filters: {} }),
		);
	});

	it("clears the filter from the loader options via Clear all filters", () => {
		renderList();
		const input = openFilterInput();
		fireEvent.change(input, { target: { value: "email" } });
		fireEvent.keyDown(input, { key: "Enter" });
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					short_description: { operator: "contains", value: "email" },
				},
			}),
		);
		fireEvent.click(screen.getByRole("button", { name: /clear all filters/i }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ filters: {} }),
		);
	});
});

/* ─── cell quick-filter actions ─── */

describe("NowList — table mode filtering (reference columns)", () => {
	const records = [
		makeRecord("1", {
			assignment_group: { value: "36c741fa", displayValue: "Openspace" },
		}),
	];
	const referenceColumn: ListColumn = {
		name: "assignment_group",
		label: "Assignment group",
		internalType: "reference",
		referenceTable: "sys_user_group",
		referenceDisplayField: "name",
		sortable: true,
	};

	function renderList(column: ListColumn = referenceColumn) {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: [column] }),
		);
		return render(
			<NowList
				table="incident"
				columns={[{ field: "assignment_group", label: "Assignment group" }]}
			/>,
		);
	}

	function typeFilter(text: string) {
		const input = screen.getByRole("textbox", {
			name: /filter value for assignment group/i,
		});
		fireEvent.change(input, { target: { value: text } });
		fireEvent.keyDown(input, { key: "Enter" });
	}

	it("matches typed text against the display field, not the stored sys_id", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		renderList();
		await userEvent.click(
			screen.getByRole("combobox", {
				name: /filter operator for assignment group/i,
			}),
		);
		await userEvent.click(screen.getByRole("option", { name: "starts with" }));
		typeFilter("Openspace");
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					assignment_group: {
						operator: "startswith",
						value: "Openspace",
						queryField: "assignment_group.name",
					},
				},
			}),
		);
	});

	it("tests the reference itself for is empty", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		renderList();
		await userEvent.click(
			screen.getByRole("combobox", {
				name: /filter operator for assignment group/i,
			}),
		);
		await userEvent.click(screen.getByRole("option", { name: "is empty" }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: { assignment_group: { operator: "isempty", value: "" } },
			}),
		);
	});

	it("keeps the sys_id for Show matching", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		const { container } = renderList();
		const cell = assertElement(container.querySelector(".ds-list__cell"));
		await userEvent.click(
			within(cell).getByRole("button", { name: /cell actions/i }),
		);
		await userEvent.click(
			screen.getByRole("menuitem", { name: /show matching/i }),
		);
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					assignment_group: {
						operator: "is",
						value: "36c741fa",
						displayValue: "Openspace",
					},
				},
			}),
		);
	});

	it("drops the Show matching sys_id when a text operator replaces is", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		const { container } = renderList();
		const cell = assertElement(container.querySelector(".ds-list__cell"));
		await userEvent.click(
			within(cell).getByRole("button", { name: /cell actions/i }),
		);
		await userEvent.click(
			screen.getByRole("menuitem", { name: /show matching/i }),
		);
		await userEvent.click(
			screen.getByRole("combobox", {
				name: /filter operator for assignment group/i,
			}),
		);
		await userEvent.click(screen.getByRole("option", { name: "contains" }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					assignment_group: {
						operator: "contains",
						value: "",
						queryField: "assignment_group.name",
					},
				},
			}),
		);
	});

	it("tests the reference itself when the layout reports no display field", () => {
		renderList({ ...referenceColumn, referenceDisplayField: undefined });
		typeFilter("Openspace");
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					assignment_group: { operator: "contains", value: "Openspace" },
				},
			}),
		);
	});
});

describe("NowList — table mode reference picker", () => {
	beforeEach(() => {
		vi.spyOn(document, "hasFocus").mockReturnValue(true);
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	const records = [
		makeRecord("1", {
			assignment_group: { value: "36c741fa", displayValue: "Openspace" },
		}),
	];
	const referenceColumn: ListColumn = {
		name: "assignment_group",
		label: "Assignment group",
		internalType: "reference",
		referenceTable: "sys_user_group",
		referenceDisplayField: "name",
		sortable: true,
	};
	const openspace = { value: "abc123", label: "Openspace", fields: {} };
	const network = { value: "def456", label: "Network", fields: {} };

	function renderList(column: ListColumn = referenceColumn, rows = records) {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: rows, total: 1, columns: [column] }),
		);
		return render(
			<NowList
				table="incident"
				columns={[{ field: "assignment_group", label: "Assignment group" }]}
			/>,
		);
	}

	async function chooseOperator(operator: string) {
		const userEvent = (await import("@testing-library/user-event")).default;
		await userEvent.click(
			screen.getByRole("combobox", {
				name: /filter operator for assignment group/i,
			}),
		);
		await userEvent.click(screen.getByRole("option", { name: operator }));
	}

	function searchBox() {
		return screen.getByRole("combobox", {
			name: /filter value for assignment group/i,
		});
	}

	function search(text: string) {
		fireEvent.change(searchBox(), { target: { value: text } });
	}

	async function pick(name: string) {
		const userEvent = (await import("@testing-library/user-event")).default;
		await userEvent.click(await screen.findByRole("option", { name }));
	}

	async function showMatching(container: HTMLElement, row = 0) {
		const userEvent = (await import("@testing-library/user-event")).default;
		const cell = assertElement(
			container.querySelectorAll(".ds-list__cell")[row],
		);
		await userEvent.click(
			within(cell).getByRole("button", { name: /cell actions/i }),
		);
		await userEvent.click(
			screen.getByRole("menuitem", { name: /show matching/i }),
		);
	}

	const sysId = "0123456789abcdef0123456789abcdef";
	const otherSysId = "fedcba9876543210fedcba9876543210";
	const rowsWithSysId = [
		makeRecord("1", {
			assignment_group: { value: sysId, displayValue: "Openspace" },
		}),
		makeRecord("2", {
			assignment_group: { value: otherSysId, displayValue: "Network" },
		}),
	];

	it("keeps the text box when the layout reports no display field", async () => {
		renderList({ ...referenceColumn, referenceDisplayField: undefined });
		await chooseOperator("is");
		expect(
			screen.getByRole("textbox", {
				name: /filter value for assignment group/i,
			}),
		).toBeInTheDocument();
		expect(vi.mocked(lookupReferences)).not.toHaveBeenCalled();
	});

	it("searches the column's table, ignoring the qualifier, and filters on the picked sys_id", async () => {
		vi.mocked(lookupReferences).mockResolvedValue([openspace]);
		renderList();
		await chooseOperator("is");
		search("Open");
		await pick("Openspace");
		expect(vi.mocked(lookupReferences)).toHaveBeenCalledWith(
			expect.objectContaining({
				table: "incident",
				field: "assignment_group",
				chars: "Open",
				params: { ignoreRefQual: true, referenceKey: "name" },
			}),
		);
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					assignment_group: {
						operator: "is",
						value: "abc123",
						displayValue: "Openspace",
					},
				},
			}),
		);
	});

	it("keeps the picked record when is changes to is not", async () => {
		vi.mocked(lookupReferences).mockResolvedValue([openspace]);
		renderList();
		await chooseOperator("is");
		search("Open");
		await pick("Openspace");
		await chooseOperator("is not");
		expect(searchBox()).toHaveValue("Openspace");
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					assignment_group: {
						operator: "isnot",
						value: "abc123",
						displayValue: "Openspace",
					},
				},
			}),
		);
	});

	it("drops the picked record when a text operator replaces is", async () => {
		vi.mocked(lookupReferences).mockResolvedValue([openspace]);
		renderList();
		await chooseOperator("is");
		search("Open");
		await pick("Openspace");
		await chooseOperator("contains");
		expect(
			screen.getByRole("textbox", {
				name: /filter value for assignment group/i,
			}),
		).toBeInTheDocument();
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					assignment_group: {
						operator: "contains",
						value: "",
						queryField: "assignment_group.name",
					},
				},
			}),
		);
	});

	it("does not pick an earlier result with the keyboard while the next search loads", async () => {
		vi.mocked(lookupReferences).mockResolvedValueOnce([openspace]);
		renderList();
		await chooseOperator("is");
		search("Open");
		await screen.findByRole("option", { name: "Openspace" });
		vi.mocked(lookupReferences).mockReturnValue(new Promise(() => {}));
		search("Net");
		fireEvent.keyDown(searchBox(), { key: "ArrowDown" });
		fireEvent.keyDown(searchBox(), { key: "Enter" });
		expect(vi.mocked(useGlideList)).not.toHaveBeenCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					assignment_group: {
						operator: "is",
						value: "abc123",
						displayValue: "Openspace",
					},
				},
			}),
		);
	});

	it("ignores a slow earlier search that settles after a newer one", async () => {
		let settleFirst: (found: (typeof openspace)[]) => void = () => {};
		vi.mocked(lookupReferences)
			.mockReturnValueOnce(
				new Promise((resolve) => {
					settleFirst = resolve;
				}),
			)
			.mockResolvedValueOnce([network]);
		renderList();
		await chooseOperator("is");
		search("Open");
		await waitFor(() => expect(vi.mocked(lookupReferences)).toHaveBeenCalled());
		search("Net");
		await screen.findByRole("option", { name: "Network" });
		settleFirst([openspace]);
		await Promise.resolve();
		expect(screen.queryByRole("option", { name: "Openspace" })).toBeNull();
		expect(screen.getByRole("option", { name: "Network" })).toBeInTheDocument();
	});

	it("shows the cell's name after Show matching, not an earlier pick's", async () => {
		vi.mocked(lookupReferences).mockResolvedValue([openspace]);
		const { container } = renderList(referenceColumn, rowsWithSysId);
		await chooseOperator("is not");
		search("Open");
		await pick("Openspace");
		vi.mocked(lookupReferences).mockClear();
		await showMatching(container, 1);
		expect(searchBox()).toHaveValue("Network");
		expect(vi.mocked(lookupReferences)).not.toHaveBeenCalled();
	});

	it("keeps the cell's name when is changes to is not", async () => {
		const { container } = renderList(referenceColumn, rowsWithSysId);
		await chooseOperator("is");
		await showMatching(container);
		await chooseOperator("is not");
		expect(searchBox()).toHaveValue("Openspace");
	});

	it("drops an unpicked search when is changes to is not", async () => {
		vi.mocked(lookupReferences).mockResolvedValue([openspace]);
		renderList();
		await chooseOperator("is");
		search("Open");
		await pick("Openspace");
		searchBox().focus();
		search("Network");
		await chooseOperator("is not");
		expect(searchBox()).toHaveValue("Openspace");
	});

	it("drops an unpicked search when Show matching reapplies the same record", async () => {
		const { container } = renderList(referenceColumn, rowsWithSysId);
		await chooseOperator("is");
		await showMatching(container);
		searchBox().focus();
		search("Network");
		await showMatching(container);
		expect(searchBox()).toHaveValue("Openspace");
	});

	it("falls back to the sys_id when the cell has no display value", async () => {
		const { container } = renderList(referenceColumn, [
			makeRecord("1", { assignment_group: { value: sysId, displayValue: "" } }),
		]);
		await chooseOperator("is");
		await showMatching(container);
		expect(searchBox()).toHaveValue(sysId);
	});

	it("keeps the same search box, still focused, after a keyboard pick and a clear", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		vi.mocked(lookupReferences).mockResolvedValue([openspace]);
		renderList();
		await chooseOperator("is");
		const box = searchBox();
		box.focus();
		search("Open");
		await screen.findByRole("option", { name: "Openspace" });
		await userEvent.keyboard("{ArrowDown}{Enter}");
		expect(searchBox()).toBe(box);
		expect(box).toHaveFocus();
		expect(box).toHaveValue("Openspace");
		await userEvent.click(screen.getByRole("button", { name: /^clear$/i }));
		expect(searchBox()).toBe(box);
		expect(box).toHaveValue("");
	});

	it("cancels a pending search when the list unmounts", async () => {
		const { unmount } = renderList();
		await chooseOperator("is");
		search("Open");
		unmount();
		await new Promise((resolve) => setTimeout(resolve, 400));
		expect(vi.mocked(lookupReferences)).not.toHaveBeenCalled();
	});

	it("cancels a pending search when the instance changes", async () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				total: 1,
				columns: [referenceColumn],
			}),
		);
		const list = (baseUrl: string) => (
			<NowInstanceProvider instance={{ baseUrl }}>
				<NowList
					table="incident"
					columns={[{ field: "assignment_group", label: "Assignment group" }]}
				/>
			</NowInstanceProvider>
		);
		const { rerender } = render(list("https://a.service-now.com"));
		await chooseOperator("is");
		search("Open");
		rerender(list("https://b.service-now.com"));
		await new Promise((resolve) => setTimeout(resolve, 400));
		expect(vi.mocked(lookupReferences)).not.toHaveBeenCalled();
	});
});

describe("NowList — table mode filtering (boolean columns)", () => {
	const records = [
		makeRecord("1", { active: { value: "true", displayValue: "true" } }),
	];
	const columns = [
		{
			name: "active",
			label: "Active",
			internalType: "boolean",
			sortable: true,
		},
	];

	function renderList() {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns }),
		);
		render(
			<NowList
				table="sys_user"
				columns={[{ field: "active", label: "Active" }]}
			/>,
		);
	}

	it("offers only the equality operators", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		renderList();
		await userEvent.click(
			screen.getByRole("combobox", { name: /filter operator for active/i }),
		);
		expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
			"is",
			"is not",
			"is empty",
			"is not empty",
		]);
	});

	it("sends active=true when true is picked", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		renderList();
		expect(
			screen.queryByRole("textbox", { name: /filter value for active/i }),
		).toBeNull();
		await userEvent.click(
			screen.getByRole("combobox", { name: /filter value for active/i }),
		);
		await userEvent.click(screen.getByRole("option", { name: "true" }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"sys_user",
			expect.objectContaining({
				filters: { active: { operator: "is", value: "true" } },
			}),
		);
	});
});

describe("NowList — table mode filtering (date columns)", () => {
	const records = [
		makeRecord("1", {
			opened_at: {
				value: "2026-12-16 10:30:00",
				displayValue: "2026-12-16 02:30:00",
			},
		}),
	];
	const columns = [
		{
			name: "opened_at",
			label: "Opened",
			internalType: "glide_date_time",
			sortable: true,
		},
	];
	const lastFilters = () => vi.mocked(useGlideList).mock.lastCall?.[1]?.filters;

	function renderList() {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns }),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "opened_at", label: "Opened" }]}
			/>,
		);
	}

	it("offers the date operators, starting on on", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		renderList();
		const operator = screen.getByRole("combobox", {
			name: /filter operator for opened/i,
		});
		expect(operator.textContent).toBe("on");
		await userEvent.click(operator);
		expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
			"on",
			"not on",
			"before",
			"after",
			"between",
			"is empty",
			"is not empty",
		]);
	});

	function typeDate(input: HTMLElement, value: string) {
		fireEvent.keyDown(input, { key: value.slice(-1) });
		fireEvent.change(input, { target: { value } });
	}

	it("filters at once on a date picked from the date picker", () => {
		renderList();
		const input = screen.getByLabelText(/filter date for opened/i);
		expect(input.getAttribute("type")).toBe("date");
		fireEvent.change(input, { target: { value: "2026-12-16" } });
		expect(lastFilters()).toEqual({
			opened_at: { operator: "on", value: "2026-12-16" },
		});
	});

	it("filters on a typed date on Enter, not while it is typed", () => {
		renderList();
		const input = screen.getByLabelText(/filter date for opened/i);
		typeDate(input, "0002-12-16");
		typeDate(input, "2026-12-16");
		expect(lastFilters()).toEqual({});
		fireEvent.keyDown(input, { key: "Enter" });
		expect(lastFilters()).toEqual({
			opened_at: { operator: "on", value: "2026-12-16" },
		});
	});

	it("filters on a typed date when focus leaves the date input", () => {
		renderList();
		const input = screen.getByLabelText(/filter date for opened/i);
		typeDate(input, "2026-12-16");
		fireEvent.blur(input);
		expect(lastFilters()).toEqual({
			opened_at: { operator: "on", value: "2026-12-16" },
		});
	});

	it("keeps the date as the start of a between range", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		renderList();
		fireEvent.change(screen.getByLabelText(/filter date for opened/i), {
			target: { value: "2026-12-01" },
		});
		await userEvent.click(
			screen.getByRole("combobox", { name: /filter operator for opened/i }),
		);
		await userEvent.click(screen.getByRole("option", { name: "between" }));
		expect(
			(
				screen.getByLabelText(
					/filter from date for opened/i,
				) as HTMLInputElement
			).value,
		).toBe("2026-12-01");
		const from = screen.getByLabelText(/filter from date for opened/i);
		const to = screen.getByLabelText(/filter to date for opened/i);
		typeDate(to, "2026-12-16");
		fireEvent.blur(from, { relatedTarget: to });
		expect(lastFilters()).toEqual({
			opened_at: { operator: "between", value: "2026-12-01," },
		});
		fireEvent.keyDown(to, { key: "Enter" });
		expect(lastFilters()).toEqual({
			opened_at: { operator: "between", value: "2026-12-01,2026-12-16" },
		});
	});

	it("adds Show matching's is to a date column's menu", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		renderList();
		const cell = assertElement(document.querySelector(".ds-list__cell"));
		await userEvent.click(
			within(cell).getByRole("button", { name: /cell actions/i }),
		);
		await userEvent.click(
			screen.getByRole("menuitem", { name: /show matching/i }),
		);
		const operator = screen.getByRole("combobox", {
			name: /filter operator for opened/i,
		});
		expect(operator.textContent).toBe("is");
		await userEvent.click(operator);
		expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
			"on",
			"not on",
			"before",
			"after",
			"between",
			"is empty",
			"is not empty",
			"is",
		]);
	});

	it("keeps the start date going back to on, and drops it through is empty", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		renderList();
		const pick = async (name: string) => {
			await userEvent.click(
				screen.getByRole("combobox", { name: /filter operator for opened/i }),
			);
			await userEvent.click(screen.getByRole("option", { name }));
		};
		await pick("between");
		fireEvent.change(screen.getByLabelText(/filter from date for opened/i), {
			target: { value: "2026-12-01" },
		});
		fireEvent.change(screen.getByLabelText(/filter to date for opened/i), {
			target: { value: "2026-12-16" },
		});
		await pick("on");
		expect(lastFilters()).toEqual({
			opened_at: { operator: "on", value: "2026-12-01" },
		});
		await pick("is empty");
		await pick("on");
		expect(lastFilters()).toEqual({
			opened_at: { operator: "on", value: "" },
		});
	});
});

describe("NowList — table mode filtering (attachment columns)", () => {
	function renderList() {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records: [makeRecord("1", {})],
				total: 1,
				columns: [
					{
						name: "u_file",
						label: "File",
						internalType: "sc_attachment",
						sortable: true,
					},
				],
			}),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "u_file", label: "File" }]}
			/>,
		);
	}

	it("waits for an operator and applies the one picked", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		renderList();
		const operator = screen.getByRole("combobox", {
			name: /filter operator for file/i,
		});
		expect(operator.textContent).toBe("Choose operator");
		expect(
			screen.queryByRole("button", { name: /clear file filter/i }),
		).toBeNull();
		await userEvent.click(operator);
		expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
			"is empty",
			"is not empty",
		]);
		await userEvent.click(screen.getByRole("option", { name: "is empty" }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: { u_file: { operator: "isempty", value: "" } },
			}),
		);
		expect(
			screen.getByRole("button", { name: /clear file filter/i }),
		).toBeTruthy();
	});
});

describe("NowList — cell actions", () => {
	const records: ListRecord[] = [
		makeRecord("1", {
			number: { value: "INC001", displayValue: "INC001" },
			short_description: {
				value: "Email server down",
				displayValue: "Email server down",
			},
		}),
		makeRecord("2", {
			number: { value: "INC002", displayValue: "INC002" },
			short_description: {
				value: "Printer offline",
				displayValue: "Printer offline",
			},
		}),
	];

	it("shows a cell actions trigger for a filterable cell with a value", () => {
		const { container } = render(
			<NowList records={records} columns={[{ field: "number" }]} />,
		);
		const cell = assertElement(container.querySelector(".ds-list__cell"));
		expect(
			within(cell).getByRole("button", { name: /cell actions/i }),
		).toBeInTheDocument();
	});

	it("omits the trigger for a column opted out of filtering", () => {
		const { container } = render(
			<NowList
				records={records}
				columns={[{ field: "number", filterable: false }]}
			/>,
		);
		const cell = assertElement(container.querySelector(".ds-list__cell"));
		expect(
			within(cell).queryByRole("button", { name: /cell actions/i }),
		).toBeNull();
	});

	it("omits the trigger when the cell has no value", () => {
		const rec: ListRecord[] = [
			makeRecord("1", { name: { value: "Alice", displayValue: "Alice" } }),
		];
		const { container } = render(
			<NowList
				records={rec}
				columns={[{ field: "name" }, { field: "missing" }]}
			/>,
		);
		const cells = container.querySelectorAll(".ds-list__cell");
		expect(
			within(assertElement(cells[0])).getByRole("button", {
				name: /cell actions/i,
			}),
		).toBeInTheDocument();
		expect(
			within(assertElement(cells[1])).queryByRole("button", {
				name: /cell actions/i,
			}),
		).toBeNull();
	});

	it("omits the trigger entirely when hideFilter is set", () => {
		const { container } = render(
			<NowList records={records} columns={[{ field: "number" }]} hideFilter />,
		);
		expect(container.querySelector(".ds-list__cell-menu")).toBeNull();
	});

	it("names each cell menu button after its column", () => {
		render(
			<NowList
				records={records}
				columns={[
					{ field: "short_description", label: "Short description" },
					{ field: "number" },
				]}
			/>,
		);
		const names = new Set(
			screen
				.getAllByRole("button", { name: /^cell actions/i })
				.map((button) => button.getAttribute("aria-label")),
		);
		expect(names).toEqual(
			new Set([
				"Cell actions for Short description",
				"Cell actions for number",
			]),
		);
	});

	it("narrows to matching rows when Show matching is selected", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		const { container } = render(
			<NowList
				records={records}
				columns={[
					{ field: "number" },
					{ field: "short_description", label: "Short description" },
				]}
			/>,
		);
		const descCell = container.querySelectorAll(".ds-list__cell")[1];
		await userEvent.click(
			within(assertElement(descCell)).getByRole("button", {
				name: /cell actions/i,
			}),
		);
		await userEvent.click(
			screen.getByRole("menuitem", { name: /show matching/i }),
		);
		expect(screen.getByText("INC001")).toBeInTheDocument();
		expect(screen.queryByText("INC002")).toBeNull();
	});

	it("excludes matching rows when Filter out is selected", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		const { container } = render(
			<NowList
				records={records}
				columns={[
					{ field: "number" },
					{ field: "short_description", label: "Short description" },
				]}
			/>,
		);
		const descCell = container.querySelectorAll(".ds-list__cell")[1];
		await userEvent.click(
			within(assertElement(descCell)).getByRole("button", {
				name: /cell actions/i,
			}),
		);
		await userEvent.click(
			screen.getByRole("menuitem", { name: /filter out/i }),
		);
		expect(screen.queryByText("INC001")).toBeNull();
		expect(screen.getByText("INC002")).toBeInTheDocument();
	});

	it("does not trigger onRowClick when a cell action is selected", async () => {
		// The trigger and the menu (portaled to <body>) both sit inside the
		// clickable <tr> in the React tree, so a click on either would also
		// bubble up to onRowClick without the menu stopping propagation.
		const userEvent = (await import("@testing-library/user-event")).default;
		const onRowClick = vi.fn();
		const { container } = render(
			<NowList
				records={records}
				columns={[{ field: "number" }]}
				onRowClick={onRowClick}
			/>,
		);
		const cell = assertElement(container.querySelector(".ds-list__cell"));
		await userEvent.click(
			within(cell).getByRole("button", { name: /cell actions/i }),
		);
		await userEvent.click(
			screen.getByRole("menuitem", { name: /show matching/i }),
		);
		expect(onRowClick).not.toHaveBeenCalled();
	});

	it("does not trigger onRowClick when a cell action is opened/selected via keyboard", async () => {
		// Opening the trigger and selecting an item with Enter are keydown
		// events, not clicks — a separate bubbling path from the click case
		// above, so it needs its own test.
		const userEvent = (await import("@testing-library/user-event")).default;
		const onRowClick = vi.fn();
		const { container } = render(
			<NowList
				records={records}
				columns={[{ field: "number" }]}
				onRowClick={onRowClick}
			/>,
		);
		const cell = assertElement(container.querySelector(".ds-list__cell"));
		const trigger = within(cell).getByRole("button", {
			name: /cell actions/i,
		});
		trigger.focus();
		await userEvent.keyboard("{Enter}"); // opens the menu
		await userEvent.keyboard("{Enter}"); // selects the focused "Show matching" item
		expect(onRowClick).not.toHaveBeenCalled();
	});
});

describe("NowList — table mode cell actions", () => {
	const records = [
		makeRecord("1", {
			short_description: {
				value: "Email server down",
				displayValue: "Email server down",
			},
		}),
	];
	const columns = [
		{
			name: "short_description",
			label: "Short description",
			internalType: "string",
			sortable: true,
		},
	];

	function renderList() {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns }),
		);
		return render(
			<NowList
				table="incident"
				columns={[{ field: "short_description", label: "Short description" }]}
			/>,
		);
	}

	it("sends an equality filter to the loader when Show matching is selected", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		const { container } = renderList();
		const cell = assertElement(container.querySelector(".ds-list__cell"));
		await userEvent.click(
			within(cell).getByRole("button", { name: /cell actions/i }),
		);
		await userEvent.click(
			screen.getByRole("menuitem", { name: /show matching/i }),
		);
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					short_description: { operator: "is", value: "Email server down" },
				},
			}),
		);
	});

	it("sends a not-equal filter to the loader when Filter out is selected", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		const { container } = renderList();
		const cell = assertElement(container.querySelector(".ds-list__cell"));
		await userEvent.click(
			within(cell).getByRole("button", { name: /cell actions/i }),
		);
		await userEvent.click(
			screen.getByRole("menuitem", { name: /filter out/i }),
		);
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					short_description: { operator: "isnot", value: "Email server down" },
				},
			}),
		);
	});

	it("replaces rather than merges with an existing filter on the same field", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		const { container } = renderList();
		const input = screen.getByRole("textbox", {
			name: /filter value for short description/i,
		});
		fireEvent.change(input, { target: { value: "printer" } });
		fireEvent.keyDown(input, { key: "Enter" });
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					short_description: { operator: "contains", value: "printer" },
				},
			}),
		);
		const cell = assertElement(container.querySelector(".ds-list__cell"));
		await userEvent.click(
			within(cell).getByRole("button", { name: /cell actions/i }),
		);
		await userEvent.click(
			screen.getByRole("menuitem", { name: /show matching/i }),
		);
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: {
					short_description: { operator: "is", value: "Email server down" },
				},
			}),
		);
	});
});

/* ─── table mode: refresh ─── */

describe("NowList — table mode refresh", () => {
	const records = [
		makeRecord("1", { number: { value: "INC001", displayValue: "INC001" } }),
	];
	const columns = [
		{
			name: "number",
			label: "Number",
			internalType: "string",
			sortable: true,
		},
	];

	it("offers a Refresh toolbar button that re-runs the loader", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		const reload = vi.fn();
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns, reload }),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "number", label: "Number" }]}
			/>,
		);
		await userEvent.click(screen.getByRole("button", { name: /refresh/i }));
		expect(reload).toHaveBeenCalledTimes(1);
	});

	it("gives a column's render a refetch that re-runs the loader", () => {
		const reload = vi.fn();
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns, reload }),
		);
		render(
			<NowList
				table="incident"
				columns={[
					{
						field: "actions",
						render: (_r, list) => (
							<button type="button" onClick={list.reload}>
								Reload row
							</button>
						),
					},
				]}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Reload row" }));
		expect(reload).toHaveBeenCalledTimes(1);
	});

	it("gives typeRenderers the same reload", () => {
		const reload = vi.fn();
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns, reload }),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "number" }]}
				typeRenderers={{
					string: (_r, _col, list) => (
						<button type="button" onClick={list.reload}>
							Reload row
						</button>
					),
				}}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Reload row" }));
		expect(reload).toHaveBeenCalledTimes(1);
	});

	it("gives a column's render a no-op reload in data mode", () => {
		render(
			<NowList
				records={records}
				hideFilter
				columns={[
					{
						field: "actions",
						render: (_r, list) => (
							<button type="button" onClick={list.reload}>
								Reload row
							</button>
						),
					},
				]}
			/>,
		);
		expect(() =>
			fireEvent.click(screen.getByRole("button", { name: "Reload row" })),
		).not.toThrow();
	});

	it("omits the Refresh button in data mode (nothing owned to reload)", () => {
		render(
			<NowList
				records={records}
				columns={[{ field: "number", label: "Number" }]}
				hideFilter
			/>,
		);
		expect(screen.queryByRole("button", { name: /refresh/i })).toBeNull();
	});

	it("keeps the Refresh toolbar button reachable when hideFilter is set and the list is empty", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		const reload = vi.fn();
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records: [], total: 0, columns, reload }),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "number", label: "Number" }]}
				hideFilter
			/>,
		);
		await userEvent.click(screen.getByRole("button", { name: /refresh/i }));
		expect(reload).toHaveBeenCalledTimes(1);
	});
});

/* ─── table mode: edit columns ─── */

describe("NowList — table mode edit columns", () => {
	const records = [
		makeRecord("1", { number: { value: "INC001", displayValue: "INC001" } }),
	];
	const layoutColumns = [
		{
			name: "number",
			label: "Number",
			internalType: "string",
			sortable: true,
		},
	];

	beforeEach(() => {
		vi.mocked(fetchAvailableColumns).mockResolvedValue([
			{ field: "number", label: "Number", isReference: false },
			{
				field: "short_description",
				label: "Short description",
				isReference: false,
			},
		]);
	});

	async function openDialog(extraProps: Record<string, unknown> = {}) {
		const userEvent = (await import("@testing-library/user-event")).default;
		render(
			<NowList
				table="incident"
				columns={[{ field: "number", label: "Number" }]}
				{...extraProps}
			/>,
		);
		await userEvent.click(
			screen.getByRole("button", { name: /edit columns/i }),
		);
		return { userEvent, dialog: within(screen.getByRole("dialog")) };
	}

	it("adds an Edit columns toolbar button", () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "number", label: "Number" }]}
			/>,
		);
		expect(
			screen.getByRole("button", { name: /edit columns/i }),
		).toBeInTheDocument();
	});

	it("omits the Edit columns button in data mode", () => {
		render(
			<NowList
				records={records}
				columns={[{ field: "number", label: "Number" }]}
			/>,
		);
		expect(screen.queryByRole("button", { name: /edit columns/i })).toBeNull();
	});

	it("moves a field from Available to Selected with the add button, and saves that order", async () => {
		const reload = vi.fn();
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				total: 1,
				columns: layoutColumns,
				reload,
			}),
		);
		const { userEvent, dialog } = await openDialog({ view: "itam_workspace" });
		await dialog.findByRole("option", { name: "Short description" });

		// "Number" is already picked, so it only shows in Selected.
		expect(
			within(
				dialog.getByRole("listbox", { name: "Selected columns" }),
			).getByRole("option", { name: "Number" }),
		).toBeInTheDocument();

		await userEvent.click(
			dialog.getByRole("option", { name: "Short description" }),
		);
		await userEvent.click(
			dialog.getByRole("button", { name: /add to selected columns/i }),
		);
		await userEvent.click(dialog.getByRole("button", { name: /^save$/i }));

		expect(saveListColumns).toHaveBeenCalledWith({
			table: "incident",
			view: "itam_workspace",
			fields: ["number", "short_description"],
		});
		expect(reload).toHaveBeenCalledTimes(1);
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	it("forwards the enclosing NowInstanceProvider's instance to fetchAvailableColumns and saveListColumns", async () => {
		const reload = vi.fn();
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				total: 1,
				columns: layoutColumns,
				reload,
			}),
		);
		const userEvent = (await import("@testing-library/user-event")).default;
		const instance = { baseUrl: "https://instance-a.service-now.com" };
		render(
			<NowInstanceProvider instance={instance}>
				<NowList
					table="incident"
					columns={[{ field: "number", label: "Number" }]}
				/>
			</NowInstanceProvider>,
		);
		await userEvent.click(
			screen.getByRole("button", { name: /edit columns/i }),
		);
		const dialog = within(screen.getByRole("dialog"));
		await dialog.findByRole("option", { name: "Short description" });

		// `NowInstanceProvider` normalizes `instance` into its own object
		// (see NowInstanceProvider.tsx), so assert on the forwarded `baseUrl`
		// rather than the exact object passed to the provider.
		expect(fetchAvailableColumns).toHaveBeenCalledWith(
			expect.objectContaining({
				table: "incident",
				instance: expect.objectContaining({ baseUrl: instance.baseUrl }),
			}),
		);

		await userEvent.click(dialog.getByRole("button", { name: /^save$/i }));

		expect(saveListColumns).toHaveBeenCalledWith(
			expect.objectContaining({
				table: "incident",
				fields: ["number"],
				instance: expect.objectContaining({ baseUrl: instance.baseUrl }),
			}),
		);
	});

	it("keeps a render-only column (no backing table field) out of the persisted save payload", async () => {
		const reload = vi.fn();
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				total: 1,
				columns: layoutColumns,
				reload,
			}),
		);
		const { userEvent, dialog } = await openDialog({
			columns: [
				{ field: "number", label: "Number" },
				{
					field: "actions",
					label: "Actions",
					render: () => null,
				},
			],
		});
		await dialog.findByRole("option", { name: "Short description" });

		// The dialog still shows it — removing it isn't the fix here, sending
		// its (nonexistent) field name to the platform is.
		expect(
			within(
				dialog.getByRole("listbox", { name: "Selected columns" }),
			).getByRole("option", { name: "Actions" }),
		).toBeInTheDocument();

		await userEvent.click(dialog.getByRole("button", { name: /^save$/i }));

		expect(vi.mocked(saveListColumns).mock.calls[0][0].fields).toEqual([
			"number",
		]);
		expect(reload).toHaveBeenCalledTimes(1);
	});

	it("moves a field back to Available with the remove button, disabling Save once nothing is picked", async () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog();
		const numberOption = await dialog.findByRole("option", {
			name: "Number",
		});
		expect(
			dialog.getByRole("listbox", { name: "Selected columns" }),
		).toContainElement(numberOption);

		await userEvent.click(numberOption);
		await userEvent.click(
			dialog.getByRole("button", { name: /remove from selected columns/i }),
		);

		expect(
			within(
				dialog.getByRole("listbox", { name: "Available columns" }),
			).getByRole("option", { name: "Number" }),
		).toBeInTheDocument();
		expect(dialog.getByRole("button", { name: /^save$/i })).toBeDisabled();
	});

	it("reorders the Selected list with the move up/down buttons", async () => {
		vi.mocked(fetchAvailableColumns).mockResolvedValue([
			{ field: "number", label: "Number", isReference: false },
			{
				field: "short_description",
				label: "Short description",
				isReference: false,
			},
			{ field: "state", label: "State", isReference: false },
		]);
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog({
			columns: [
				{ field: "number", label: "Number" },
				{ field: "short_description", label: "Short description" },
				{ field: "state", label: "State" },
			],
		});
		await dialog.findByRole("option", { name: "Number" });

		const selectedLabels = () =>
			within(dialog.getByRole("listbox", { name: "Selected columns" }))
				.getAllByRole("option")
				.map((el) => el.textContent);
		expect(selectedLabels()).toEqual(["Number", "Short description", "State"]);

		const moveUp = dialog.getByRole("button", { name: /move up/i });
		const moveDown = dialog.getByRole("button", { name: /move down/i });
		expect(moveUp).toBeDisabled();
		expect(moveDown).toBeDisabled();

		await userEvent.click(dialog.getByRole("option", { name: "State" }));
		expect(moveUp).toBeEnabled();
		expect(moveDown).toBeDisabled();

		await userEvent.click(moveUp);
		expect(selectedLabels()).toEqual(["Number", "State", "Short description"]);

		await userEvent.click(moveUp);
		expect(selectedLabels()).toEqual(["State", "Number", "Short description"]);
		expect(moveUp).toBeDisabled();
		expect(moveDown).toBeEnabled();

		await userEvent.click(moveDown);
		expect(selectedLabels()).toEqual(["Number", "State", "Short description"]);
	});

	it("disables move up/down when the search box leaves only one Selected item visible", async () => {
		vi.mocked(fetchAvailableColumns).mockResolvedValue([
			{ field: "alpha", label: "Alpha", isReference: false },
			{ field: "bravo", label: "Bravo", isReference: false },
			{ field: "charlie", label: "Charlie", isReference: false },
			{ field: "delta", label: "Delta", isReference: false },
		]);
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog({
			columns: [
				{ field: "alpha", label: "Alpha" },
				{ field: "bravo", label: "Bravo" },
				{ field: "charlie", label: "Charlie" },
				{ field: "delta", label: "Delta" },
			],
		});
		await dialog.findByRole("option", { name: "Alpha" });

		// "delta" leaves exactly one Selected item visible — a lone visible
		// pick has no visible neighbor to move past, even though it does have
		// hidden ones on either side of it in the full order.
		await userEvent.type(
			dialog.getByRole("textbox", { name: /find a column/i }),
			"delta",
		);
		await userEvent.click(dialog.getByRole("option", { name: "Delta" }));

		expect(dialog.getByRole("button", { name: /move up/i })).toBeDisabled();
		expect(dialog.getByRole("button", { name: /move down/i })).toBeDisabled();
	});

	it("reorders relative to the visible order (not the hidden full order) while the search box filters Selected", async () => {
		vi.mocked(fetchAvailableColumns).mockResolvedValue([
			{ field: "alpha", label: "Alpha", isReference: false },
			{ field: "bravo", label: "Bravo", isReference: false },
			{ field: "charlie", label: "Charlie", isReference: false },
			{ field: "delta", label: "Delta", isReference: false },
		]);
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog({
			columns: [
				{ field: "alpha", label: "Alpha" },
				{ field: "bravo", label: "Bravo" },
				{ field: "charlie", label: "Charlie" },
				{ field: "delta", label: "Delta" },
			],
		});
		await dialog.findByRole("option", { name: "Alpha" });

		const selectedLabels = () =>
			within(dialog.getByRole("listbox", { name: "Selected columns" }))
				.getAllByRole("option")
				.map((el) => el.textContent);

		// "r" hides Alpha and Delta, leaving Bravo and Charlie visible (in that
		// order) — Bravo has no visible predecessor, so only "move down" should
		// be enabled.
		await userEvent.type(
			dialog.getByRole("textbox", { name: /find a column/i }),
			"r",
		);
		expect(selectedLabels()).toEqual(["Bravo", "Charlie"]);
		await userEvent.click(dialog.getByRole("option", { name: "Bravo" }));
		expect(dialog.getByRole("button", { name: /move up/i })).toBeDisabled();
		expect(dialog.getByRole("button", { name: /move down/i })).toBeEnabled();

		await userEvent.click(dialog.getByRole("button", { name: /move down/i }));
		expect(selectedLabels()).toEqual(["Charlie", "Bravo"]);

		// Clearing the search reveals the hidden Alpha/Delta exactly where they
		// were — only Bravo and Charlie's relative order changed.
		await userEvent.clear(
			dialog.getByRole("textbox", { name: /find a column/i }),
		);
		expect(selectedLabels()).toEqual(["Alpha", "Charlie", "Bravo", "Delta"]);
	});

	it("lands a moved field truly adjacent to its new visible neighbor, even with a hidden field between them", async () => {
		vi.mocked(fetchAvailableColumns).mockResolvedValue([
			{ field: "v1", label: "Vis1", isReference: false },
			{ field: "h1", label: "Hid1", isReference: false },
			{ field: "v2", label: "Vis2", isReference: false },
			{ field: "h2", label: "Hid2", isReference: false },
			{ field: "v3", label: "Vis3", isReference: false },
		]);
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog({
			columns: [
				{ field: "v1", label: "Vis1" },
				{ field: "h1", label: "Hid1" },
				{ field: "v2", label: "Vis2" },
				{ field: "h2", label: "Hid2" },
				{ field: "v3", label: "Vis3" },
			],
		});
		await dialog.findByRole("option", { name: "Vis1" });

		const selectedLabels = () =>
			within(dialog.getByRole("listbox", { name: "Selected columns" }))
				.getAllByRole("option")
				.map((el) => el.textContent);

		// "Vis" leaves Vis1/Vis2/Vis3 visible, with a hidden field (Hid1, Hid2)
		// wedged between each pair.
		await userEvent.type(
			dialog.getByRole("textbox", { name: /find a column/i }),
			"Vis",
		);
		expect(selectedLabels()).toEqual(["Vis1", "Vis2", "Vis3"]);

		// Move the last visible item to the top: two clicks, past the hidden
		// field each time.
		await userEvent.click(dialog.getByRole("option", { name: "Vis3" }));
		const moveUp = dialog.getByRole("button", { name: /move up/i });
		await userEvent.click(moveUp);
		await userEvent.click(moveUp);
		expect(selectedLabels()).toEqual(["Vis3", "Vis1", "Vis2"]);

		// In the real (unfiltered) list, Vis3 must sit right above Vis1 — not
		// with Hid1 (or anything else) still wedged between them.
		await userEvent.clear(
			dialog.getByRole("textbox", { name: /find a column/i }),
		);
		expect(selectedLabels()).toEqual(["Vis3", "Vis1", "Hid1", "Vis2", "Hid2"]);
	});

	it("transfers multiple Ctrl/Cmd-selected fields at once", async () => {
		vi.mocked(fetchAvailableColumns).mockResolvedValue([
			{ field: "number", label: "Number", isReference: false },
			{
				field: "short_description",
				label: "Short description",
				isReference: false,
			},
			{ field: "state", label: "State", isReference: false },
		]);
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog();
		await dialog.findByRole("option", { name: "Short description" });

		await userEvent.click(
			dialog.getByRole("option", { name: "Short description" }),
		);
		// user-event's click() doesn't accept a modifier-keys option; fireEvent
		// lets us set ctrlKey directly on the simulated MouseEvent.
		fireEvent.click(dialog.getByRole("option", { name: "State" }), {
			ctrlKey: true,
		});
		await userEvent.click(
			dialog.getByRole("button", { name: /add to selected columns/i }),
		);

		const selectedBox = dialog.getByRole("listbox", {
			name: "Selected columns",
		});
		const selectedLabels = within(selectedBox)
			.getAllByRole("option")
			.map((el) => el.textContent);
		expect(selectedLabels).toEqual(["Number", "Short description", "State"]);

		// Both moved items stay selected in the destination — not just the
		// first — so a follow-up transfer (button or arrow key) can move the
		// whole batch back together in one action.
		expect(
			within(selectedBox).getByRole("option", { name: "Short description" }),
		).toHaveAttribute("aria-selected", "true");
		expect(
			within(selectedBox).getByRole("option", { name: "State" }),
		).toHaveAttribute("aria-selected", "true");

		await userEvent.click(
			dialog.getByRole("button", { name: /remove from selected columns/i }),
		);
		const availableLabels = within(
			dialog.getByRole("listbox", { name: "Available columns" }),
		)
			.getAllByRole("option")
			.map((el) => el.textContent);
		expect(availableLabels).toEqual(["Short description", "State"]);
	});

	it("shift-clicks a contiguous range in the Available list", async () => {
		vi.mocked(fetchAvailableColumns).mockResolvedValue([
			{ field: "number", label: "Number", isReference: false },
			{
				field: "short_description",
				label: "Short description",
				isReference: false,
			},
			{ field: "state", label: "State", isReference: false },
		]);
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog();
		await dialog.findByRole("option", { name: "Short description" });

		await userEvent.click(
			dialog.getByRole("option", { name: "Short description" }),
		);
		// user-event's click() doesn't accept a modifier-keys option; fireEvent
		// lets us set shiftKey directly on the simulated MouseEvent.
		fireEvent.click(dialog.getByRole("option", { name: "State" }), {
			shiftKey: true,
		});

		expect(
			dialog.getByRole("option", { name: "Short description" }),
		).toHaveAttribute("aria-selected", "true");
		expect(dialog.getByRole("option", { name: "State" })).toHaveAttribute(
			"aria-selected",
			"true",
		);
	});

	it("shift-clicks a single field instead of ranging, once the anchor is filtered out of view", async () => {
		// "Bravo" and "Charlie" share an "r" that "Alpha" and "Delta" don't —
		// searching "r" hides the anchor ("Alpha") while leaving 2+ items
		// visible, with the clicked field ("Bravo") not last in that filtered
		// list. That combination is what exposes the bug: a stale anchor
		// resolves to index -1, and slicing from -1 up to a non-last index
		// silently produces an empty range instead of the clicked field.
		vi.mocked(fetchAvailableColumns).mockResolvedValue([
			{ field: "number", label: "Number", isReference: false },
			{ field: "alpha", label: "Alpha", isReference: false },
			{ field: "bravo", label: "Bravo", isReference: false },
			{ field: "charlie", label: "Charlie", isReference: false },
			{ field: "delta", label: "Delta", isReference: false },
		]);
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog();
		await dialog.findByRole("option", { name: "Alpha" });

		// Plain click sets the range anchor to "Alpha".
		await userEvent.click(dialog.getByRole("option", { name: "Alpha" }));

		// Search hides the anchor from the rendered items, without clearing it,
		// leaving "Bravo" (not last) and "Charlie" visible.
		await userEvent.type(
			dialog.getByRole("textbox", { name: /find a column/i }),
			"r",
		);
		expect(dialog.queryByRole("option", { name: "Alpha" })).toBeNull();
		expect(dialog.getByRole("option", { name: "Bravo" })).toBeInTheDocument();
		expect(dialog.getByRole("option", { name: "Charlie" })).toBeInTheDocument();

		// Shift-clicking "Bravo" now has no valid anchor to range from — it
		// should fall back to selecting just "Bravo", not an empty slice.
		fireEvent.click(dialog.getByRole("option", { name: "Bravo" }), {
			shiftKey: true,
		});
		expect(dialog.getByRole("option", { name: "Bravo" })).toHaveAttribute(
			"aria-selected",
			"true",
		);

		await userEvent.clear(
			dialog.getByRole("textbox", { name: /find a column/i }),
		);
		expect(dialog.getByRole("option", { name: "Bravo" })).toHaveAttribute(
			"aria-selected",
			"true",
		);
		expect(dialog.getByRole("option", { name: "Alpha" })).toHaveAttribute(
			"aria-selected",
			"false",
		);
		expect(dialog.getByRole("option", { name: "Charlie" })).toHaveAttribute(
			"aria-selected",
			"false",
		);
		expect(dialog.getByRole("option", { name: "Delta" })).toHaveAttribute(
			"aria-selected",
			"false",
		);
	});

	it("navigates and selects with the keyboard (arrows, space, enter)", async () => {
		vi.mocked(fetchAvailableColumns).mockResolvedValue([
			{ field: "number", label: "Number", isReference: false },
			{
				field: "short_description",
				label: "Short description",
				isReference: false,
			},
			{ field: "state", label: "State", isReference: false },
		]);
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog();
		await dialog.findByRole("option", { name: "Short description" });
		const available = dialog.getByRole("listbox", {
			name: "Available columns",
		});

		await userEvent.click(available);
		await userEvent.keyboard("{ArrowDown}"); // focus + select "Short description"
		expect(
			dialog.getByRole("option", { name: "Short description" }),
		).toHaveAttribute("aria-selected", "true");

		await userEvent.keyboard("{ArrowDown}"); // plain Arrow moves focus AND replaces the selection with "State"
		expect(dialog.getByRole("option", { name: "State" })).toHaveAttribute(
			"aria-selected",
			"true",
		);
		expect(
			dialog.getByRole("option", { name: "Short description" }),
		).toHaveAttribute("aria-selected", "false");

		await userEvent.keyboard(" "); // Space toggles the focused option off
		expect(dialog.getByRole("option", { name: "State" })).toHaveAttribute(
			"aria-selected",
			"false",
		);
		await userEvent.keyboard(" "); // …and back on
		expect(dialog.getByRole("option", { name: "State" })).toHaveAttribute(
			"aria-selected",
			"true",
		);

		await userEvent.keyboard("{Shift>}{ArrowUp}{/Shift}"); // extends the range back to "Short description"
		expect(
			dialog.getByRole("option", { name: "Short description" }),
		).toHaveAttribute("aria-selected", "true");
		expect(dialog.getByRole("option", { name: "State" })).toHaveAttribute(
			"aria-selected",
			"true",
		);

		await userEvent.keyboard("{Enter}"); // activates the focused option ("Short description")

		expect(
			within(
				dialog.getByRole("listbox", { name: "Selected columns" }),
			).getByRole("option", { name: "Short description" }),
		).toBeInTheDocument();
	});

	it("scrolls the active option into view as arrow navigation moves it", async () => {
		vi.mocked(fetchAvailableColumns).mockResolvedValue([
			{ field: "number", label: "Number", isReference: false },
			{
				field: "short_description",
				label: "Short description",
				isReference: false,
			},
			{ field: "state", label: "State", isReference: false },
		]);
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const scrollIntoView = vi.spyOn(
			Element.prototype,
			"scrollIntoView",
		) as unknown as ReturnType<typeof vi.fn>;
		try {
			const { userEvent, dialog } = await openDialog();
			const available = dialog.getByRole("listbox", {
				name: "Available columns",
			});
			await within(available).findByRole("option", {
				name: "Short description",
			});

			await userEvent.click(available);
			scrollIntoView.mockClear();
			await userEvent.keyboard("{ArrowDown}");

			expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });
			const scrolledOption = scrollIntoView.mock.contexts[0] as HTMLElement;
			expect(scrolledOption).toBe(
				within(available).getByRole("option", { name: "Short description" }),
			);
		} finally {
			scrollIntoView.mockRestore();
		}
	});

	it("moves focus into the destination listbox, onto the transferred item, on every transfer path", async () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog();
		const available = dialog.getByRole("listbox", {
			name: "Available columns",
		});
		const selected = dialog.getByRole("listbox", { name: "Selected columns" });
		const activeOptionText = (listbox: HTMLElement) => {
			const id = listbox.getAttribute("aria-activedescendant");
			return id ? document.getElementById(id)?.textContent : null;
		};

		// Button click: Available -> Selected.
		await userEvent.click(
			await within(available).findByRole("option", {
				name: "Short description",
			}),
		);
		await userEvent.click(
			dialog.getByRole("button", { name: /add to selected columns/i }),
		);
		expect(document.activeElement).toBe(selected);
		expect(activeOptionText(selected)).toBe("Short description");

		// Button click: Selected -> Available (back again).
		await userEvent.click(
			within(selected).getByRole("option", { name: "Short description" }),
		);
		await userEvent.click(
			dialog.getByRole("button", { name: /remove from selected columns/i }),
		);
		expect(document.activeElement).toBe(available);
		expect(activeOptionText(available)).toBe("Short description");

		// Double-click: Available -> Selected.
		await userEvent.dblClick(
			within(available).getByRole("option", { name: "Short description" }),
		);
		expect(document.activeElement).toBe(selected);
		expect(activeOptionText(selected)).toBe("Short description");
	});

	it("transfers with ArrowRight/ArrowLeft, contextually per panel", async () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog();
		const available = dialog.getByRole("listbox", {
			name: "Available columns",
		});
		const selected = dialog.getByRole("listbox", { name: "Selected columns" });
		await within(available).findByRole("option", {
			name: "Short description",
		});

		// ArrowLeft in Available has nowhere to go — a no-op.
		await userEvent.click(available);
		await userEvent.keyboard("{ArrowDown}"); // focus + select "Short description"
		await userEvent.keyboard("{ArrowLeft}");
		expect(
			within(available).getByRole("option", { name: "Short description" }),
		).toBeInTheDocument();

		// ArrowRight transfers the selection to Selected, mirroring the ">" button.
		await userEvent.keyboard("{ArrowRight}");
		expect(
			within(selected).getByRole("option", { name: "Short description" }),
		).toBeInTheDocument();
		expect(
			within(available).queryByRole("option", { name: "Short description" }),
		).toBeNull();

		// ArrowRight in Selected has nowhere to go — a no-op.
		await userEvent.click(selected);
		await userEvent.keyboard("{ArrowDown}{ArrowDown}"); // focus + select "Short description"
		await userEvent.keyboard("{ArrowRight}");
		expect(
			within(selected).getByRole("option", { name: "Short description" }),
		).toBeInTheDocument();

		// ArrowLeft transfers it back, mirroring the "<" button.
		await userEvent.keyboard("{ArrowLeft}");
		expect(
			within(available).getByRole("option", { name: "Short description" }),
		).toBeInTheDocument();
		expect(
			within(selected).queryByRole("option", { name: "Short description" }),
		).toBeNull();
	});

	it("transfers a field directly on double-click", async () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog();
		await userEvent.dblClick(
			await dialog.findByRole("option", { name: "Short description" }),
		);

		const selected = within(
			dialog.getByRole("listbox", { name: "Selected columns" }),
		);
		expect(
			selected.getByRole("option", { name: "Short description" }),
		).toBeInTheDocument();

		// Double-click also transfers the other way, out of Selected.
		await userEvent.dblClick(
			selected.getByRole("option", { name: "Short description" }),
		);
		expect(
			selected.queryByRole("option", { name: "Short description" }),
		).toBeNull();
		expect(
			within(
				dialog.getByRole("listbox", { name: "Available columns" }),
			).getByRole("option", { name: "Short description" }),
		).toBeInTheDocument();
	});

	it("fires onColumnsChange, and skips the default save when preventDefault is called", async () => {
		const reload = vi.fn();
		const onColumnsChange = vi.fn((_columns, event) => event.preventDefault());
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				total: 1,
				columns: layoutColumns,
				reload,
			}),
		);
		const numberRender = () => null;
		const { userEvent, dialog } = await openDialog({
			columns: [
				{ field: "number", label: "Number", width: 120, render: numberRender },
			],
			onColumnsChange,
		});
		await userEvent.click(
			await dialog.findByRole("option", { name: "Short description" }),
		);
		await userEvent.click(
			dialog.getByRole("button", { name: /add to selected columns/i }),
		);
		await userEvent.click(dialog.getByRole("button", { name: /^save$/i }));

		expect(onColumnsChange).toHaveBeenCalledTimes(1);
		const [newColumns] = onColumnsChange.mock.calls[0];
		// "Number" was already in `columns`, with a custom render/width — that
		// must survive, not get rebuilt into a bare {field, label}.
		expect(newColumns[0]).toMatchObject({
			field: "number",
			width: 120,
			render: numberRender,
		});
		// "Short description" is newly picked, with no prior definition to
		// carry over.
		expect(newColumns[1]).toEqual({
			field: "short_description",
			label: "Short description",
		});
		expect(saveListColumns).not.toHaveBeenCalled();
		expect(reload).not.toHaveBeenCalled();
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	it("closes without saving when Cancel is clicked", async () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog();
		await dialog.findByRole("option", { name: "Short description" });
		await userEvent.click(dialog.getByRole("button", { name: /cancel/i }));

		expect(saveListColumns).not.toHaveBeenCalled();
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	it("filters the Available list by the search box", async () => {
		vi.mocked(fetchAvailableColumns).mockResolvedValue([
			{ field: "number", label: "Number", isReference: false },
			{
				field: "short_description",
				label: "Short description",
				isReference: false,
			},
			{ field: "state", label: "State", isReference: false },
		]);
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog();
		await dialog.findByRole("option", { name: "Short description" });

		await userEvent.type(
			dialog.getByRole("textbox", { name: /find a column/i }),
			"short",
		);

		const available = within(
			dialog.getByRole("listbox", { name: "Available columns" }),
		);
		expect(
			available.getByRole("option", { name: "Short description" }),
		).toBeInTheDocument();
		expect(available.queryByRole("option", { name: "State" })).toBeNull();
	});

	it("shows a clear button in the search box only once it has text, and clears it on click", async () => {
		vi.mocked(fetchAvailableColumns).mockResolvedValue([
			{ field: "number", label: "Number", isReference: false },
			{
				field: "short_description",
				label: "Short description",
				isReference: false,
			},
			{ field: "state", label: "State", isReference: false },
		]);
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog();
		await dialog.findByRole("option", { name: "Short description" });

		expect(dialog.queryByRole("button", { name: /clear search/i })).toBeNull();

		const search = dialog.getByRole("textbox", { name: /find a column/i });
		await userEvent.type(search, "state");
		expect(
			dialog.queryByRole("option", { name: "Short description" }),
		).toBeNull();

		await userEvent.click(
			dialog.getByRole("button", { name: /clear search/i }),
		);
		expect(search).toHaveValue("");
		expect(
			dialog.getByRole("option", { name: "Short description" }),
		).toBeInTheDocument();
		expect(dialog.queryByRole("button", { name: /clear search/i })).toBeNull();
	});

	it("also filters the Selected list by the search box", async () => {
		vi.mocked(fetchAvailableColumns).mockResolvedValue([
			{ field: "number", label: "Number", isReference: false },
			{
				field: "short_description",
				label: "Short description",
				isReference: false,
			},
			{ field: "state", label: "State", isReference: false },
		]);
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog({
			columns: [
				{ field: "number", label: "Number" },
				{ field: "state", label: "State" },
			],
		});
		await dialog.findByRole("option", { name: "Short description" });

		await userEvent.type(
			dialog.getByRole("textbox", { name: /find a column/i }),
			"num",
		);

		const selected = within(
			dialog.getByRole("listbox", { name: "Selected columns" }),
		);
		expect(
			selected.getByRole("option", { name: "Number" }),
		).toBeInTheDocument();
		expect(selected.queryByRole("option", { name: "State" })).toBeNull();
		// "num" doesn't match anything still in Available, either.
		expect(
			within(
				dialog.getByRole("listbox", { name: "Available columns" }),
			).queryByRole("option", { name: "Short description" }),
		).toBeNull();
	});

	it("shows 'No matching columns' (not 'No columns selected') when search filters out every picked field", async () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog();
		await dialog.findByRole("option", { name: "Short description" });

		await userEvent.type(
			dialog.getByRole("textbox", { name: /find a column/i }),
			"zzz",
		);

		expect(
			within(
				dialog.getByRole("listbox", { name: "Selected columns" }),
			).getByText("No matching columns."),
		).toBeInTheDocument();
	});

	it("disables Remove and drops a pick from Selected once the search box filters it out of view", async () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog();
		const numberOption = await dialog.findByRole("option", {
			name: "Number",
		});

		await userEvent.click(numberOption);
		const removeButton = dialog.getByRole("button", {
			name: /remove from selected columns/i,
		});
		expect(removeButton).toBeEnabled();

		// The search hides "Number" from Selected without the user ever
		// clicking Remove — the stale pick should be dropped, not silently
		// carried until a click that would move nothing.
		await userEvent.type(
			dialog.getByRole("textbox", { name: /find a column/i }),
			"short",
		);
		expect(dialog.queryByRole("option", { name: "Number" })).toBeNull();
		expect(removeButton).toBeDisabled();
	});

	it("disables Add and drops a pick from Available once the search box filters it out of view", async () => {
		vi.mocked(fetchAvailableColumns).mockResolvedValue([
			{ field: "number", label: "Number", isReference: false },
			{
				field: "short_description",
				label: "Short description",
				isReference: false,
			},
			{ field: "state", label: "State", isReference: false },
		]);
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { userEvent, dialog } = await openDialog();
		await dialog.findByRole("option", { name: "Short description" });

		await userEvent.click(
			dialog.getByRole("option", { name: "Short description" }),
		);
		const addButton = dialog.getByRole("button", {
			name: /add to selected columns/i,
		});
		expect(addButton).toBeEnabled();

		// The search hides "Short description" without the user ever clicking
		// Add — the stale pick should be dropped, not silently carried until a
		// click that would move nothing.
		await userEvent.type(
			dialog.getByRole("textbox", { name: /find a column/i }),
			"state",
		);
		expect(
			dialog.queryByRole("option", { name: "Short description" }),
		).toBeNull();
		expect(addButton).toBeDisabled();

		await userEvent.clear(
			dialog.getByRole("textbox", { name: /find a column/i }),
		);
		expect(
			dialog.getByRole("option", { name: "Short description" }),
		).toHaveAttribute("aria-selected", "false");
	});

	it("shows an inline error instead of the Available list when the field list fails to load", async () => {
		vi.mocked(fetchAvailableColumns).mockRejectedValue(
			new Error("network down"),
		);
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { dialog } = await openDialog();

		expect(await dialog.findByText(/network down/i)).toBeInTheDocument();
		expect(
			dialog.queryByRole("listbox", { name: "Available columns" }),
		).toBeNull();
		// The Selected list doesn't depend on the fetch, so it still renders.
		expect(
			dialog.getByRole("listbox", { name: "Selected columns" }),
		).toBeInTheDocument();
	});

	it("shows an inline error and keeps the dialog open when saving fails", async () => {
		const reload = vi.fn();
		vi.mocked(saveListColumns).mockRejectedValue(new Error("save failed"));
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				total: 1,
				columns: layoutColumns,
				reload,
			}),
		);
		const { userEvent, dialog } = await openDialog();
		await dialog.findByRole("option", { name: "Short description" });
		await userEvent.click(dialog.getByRole("button", { name: /^save$/i }));

		expect(await dialog.findByText(/save failed/i)).toBeInTheDocument();
		expect(reload).not.toHaveBeenCalled();
		expect(screen.getByRole("dialog")).toBeInTheDocument();
	});

	it("reseeds the Selected list if the consumer's columns change while the dialog is open", async () => {
		const { waitFor } = await import("@testing-library/react");
		const userEvent = (await import("@testing-library/user-event")).default;
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
		);
		const { rerender } = render(
			<NowList
				table="incident"
				columns={[{ field: "number", label: "Number" }]}
			/>,
		);
		await userEvent.click(
			screen.getByRole("button", { name: /edit columns/i }),
		);
		const dialog = within(screen.getByRole("dialog"));
		const selected = () =>
			within(dialog.getByRole("listbox", { name: "Selected columns" }));
		expect(
			await selected().findByRole("option", { name: "Number" }),
		).toBeInTheDocument();

		// The consumer swaps its `columns` prop for a different field set while
		// the dialog stays open — the dialog shouldn't keep showing the stale
		// "Number" pick.
		rerender(
			<NowList
				table="incident"
				columns={[{ field: "state", label: "State" }]}
			/>,
		);

		await waitFor(() =>
			expect(
				selected().getByRole("option", { name: "State" }),
			).toBeInTheDocument(),
		);
		expect(selected().queryByRole("option", { name: "Number" })).toBeNull();
	});

	it("doesn't redo metaByField's fallback pass on a render that doesn't change the picked fields or their labels", async () => {
		// `metaByField` derives its fallback entries from a JSON.parse of a
		// memoized [field, label] key — a spy on JSON.parse, filtered to that
		// exact key, tells us whether the memo actually skipped recomputing,
		// which isn't otherwise observable from outside the component.
		const parseSpy = vi.spyOn(JSON, "parse");
		try {
			vi.mocked(useGlideList).mockReturnValue(
				makeUseGlideListResult({ records, total: 1, columns: layoutColumns }),
			);
			const { dialog } = await openDialog();
			await dialog.findByRole("option", { name: "Short description" });

			const expectedKey = JSON.stringify([["number", "Number"]]);
			const callsForKey = () =>
				parseSpy.mock.calls.filter((call) => call[0] === expectedKey).length;
			const before = callsForKey();
			// Sanity check: the memo actually ran (via this key) at least once
			// while opening the dialog — otherwise the assertion below would
			// pass vacuously.
			expect(before).toBeGreaterThan(0);

			// Sorting the underlying list re-renders GlideBackedList — and with
			// it, rebuilds `effectiveColumns` as a brand-new array — without
			// changing any picked field or label. metaByField shouldn't redo its
			// fallback pass for that. The sort button sits in the table behind
			// the open dialog, which Radix marks `aria-hidden` — query the raw
			// DOM node instead of by role.
			const sortButton = document.querySelector(".ds-list__sort");
			if (!sortButton) throw new Error("sort button not found");
			fireEvent.click(sortButton);

			expect(callsForKey()).toBe(before);
		} finally {
			parseSpy.mockRestore();
		}
	});

	/* ─── a saved selection is personalization on top of `columns` ─── */

	// The layout the platform reports back after the save, wide enough to label
	// a column the user adds from the dialog.
	const layoutWithDescription = [
		...layoutColumns,
		{
			name: "short_description",
			label: "Short description",
			internalType: "string",
			sortable: true,
		},
	];

	async function addDescriptionAndSave(
		extraProps: Record<string, unknown> = {},
	) {
		const { userEvent, dialog } = await openDialog(extraProps);
		await userEvent.click(
			await dialog.findByRole("option", { name: "Short description" }),
		);
		await userEvent.click(
			dialog.getByRole("button", { name: /add to selected columns/i }),
		);
		await userEvent.click(dialog.getByRole("button", { name: /^save$/i }));
		return { userEvent };
	}

	it("renders a saved selection even though `columns` names a narrower set", async () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				total: 1,
				columns: layoutWithDescription,
			}),
		);
		await addDescriptionAndSave();

		expect(
			await screen.findByRole("columnheader", { name: "Short description" }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("columnheader", { name: "Number" }),
		).toBeInTheDocument();
	});

	it("refetches the personalized field set, so a newly added column has data", async () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				total: 1,
				columns: layoutWithDescription,
			}),
		);
		await addDescriptionAndSave();
		await screen.findByRole("columnheader", { name: "Short description" });

		// Without this the request stays scoped to the original `columns`
		// fields and the new column renders permanently empty.
		expect(useGlideList).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({ fields: ["number", "short_description"] }),
		);
	});

	it("keeps a declared column's own definition through a saved selection", async () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				total: 1,
				columns: layoutWithDescription,
			}),
		);
		await addDescriptionAndSave({
			columns: [
				{
					field: "number",
					label: "Number",
					width: 120,
					render: () => <span>CUSTOM CELL</span>,
				},
			],
		});
		await screen.findByRole("columnheader", { name: "Short description" });

		// Rebuilding the picked fields as bare `{ field }` would drop the
		// consumer's renderer along with the width.
		expect(screen.getByText("CUSTOM CELL")).toBeInTheDocument();
	});

	it("drops a column the user removed, even though `columns` still names it", async () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				total: 1,
				columns: layoutWithDescription,
			}),
		);
		const { userEvent, dialog } = await openDialog({
			columns: [
				{ field: "number", label: "Number" },
				{ field: "short_description", label: "Short description" },
			],
		});
		const selected = within(
			await dialog.findByRole("listbox", { name: "Selected columns" }),
		);
		await userEvent.click(
			selected.getByRole("option", { name: "Short description" }),
		);
		await userEvent.click(
			dialog.getByRole("button", { name: /remove from selected columns/i }),
		);
		await userEvent.click(dialog.getByRole("button", { name: /^save$/i }));

		const { waitFor } = await import("@testing-library/react");
		await waitFor(() =>
			expect(
				screen.queryByRole("columnheader", { name: "Short description" }),
			).toBeNull(),
		);
		expect(
			screen.getByRole("columnheader", { name: "Number" }),
		).toBeInTheDocument();
	});

	it("leaves `columns` in control when onColumnsChange calls preventDefault", async () => {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				total: 1,
				columns: layoutWithDescription,
			}),
		);
		await addDescriptionAndSave({
			onColumnsChange: (
				_columns: unknown,
				event: { preventDefault: () => void },
			) => event.preventDefault(),
		});

		// preventDefault hands persistence *and* rendering back to the consumer,
		// so the list still shows exactly what `columns` declares.
		expect(
			screen.queryByRole("columnheader", { name: "Short description" }),
		).toBeNull();
		expect(
			screen.getByRole("columnheader", { name: "Number" }),
		).toBeInTheDocument();
	});
});

/* ─── table mode filtering: choice-backed columns ─── */
//
// A choice field's stored value (e.g. incident `priority` stores `1`) differs
// from its display label ("1 - Critical"). A free-text filter sent straight
// into the server-side query compares against the label and never matches,
// silently returning zero rows — see `useChoiceFilterOptions`. These columns
// get a dropdown of the field's real values instead.

describe("NowList — table mode filtering (choice columns)", () => {
	const records = [
		makeRecord("1", { priority: { value: "1", displayValue: "1 - Critical" } }),
	];

	// `isChoice` mirrors the layout's own signal (see `ListColumn.isChoice`) —
	// independent of `internalType`, since e.g. incident's `priority` reports
	// `internalType: "integer"` but is choice-backed.
	function renderList(internalType: string, isChoice = true) {
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				total: 1,
				columns: [
					{
						name: "priority",
						label: "Priority",
						internalType,
						sortable: true,
						isChoice,
					},
				],
			}),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "priority", label: "Priority" }]}
			/>,
		);
	}

	function mockChoices() {
		vi.mocked(fetchListFilterChoiceOptionsBatch).mockResolvedValue({
			priority: [
				{ value: "", label: "-- None --" },
				{ value: "1", label: "1 - Critical" },
				{ value: "2", label: "2 - High" },
				{ value: "3", label: "3 - Moderate" },
			],
		});
	}

	it("hides the operator picker and renders a checklist trigger once real options resolve", async () => {
		mockChoices();
		renderList("integer");

		expect(
			await screen.findByRole("button", { name: /filter value for priority/i }),
		).toBeInTheDocument();
		expect(
			screen.queryByRole("combobox", { name: /filter operator for priority/i }),
		).toBeNull();
	});

	it("commits the raw values of every checked option, joined by comma, as an `in` filter", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		mockChoices();
		renderList("integer");

		const trigger = await screen.findByRole("button", {
			name: /filter value for priority/i,
		});
		await userEvent.click(trigger);
		await userEvent.click(
			screen.getByRole("checkbox", { name: "1 - Critical" }),
		);
		await userEvent.click(screen.getByRole("checkbox", { name: "2 - High" }));

		// The raw stored values ("1", "2"), not the labels, go into the query.
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: { priority: { operator: "in", value: "1,2" } },
			}),
		);
	});

	it("checks every option via Select all, and clears them via Select none", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		mockChoices();
		renderList("integer");

		const trigger = await screen.findByRole("button", {
			name: /filter value for priority/i,
		});
		await userEvent.click(trigger);
		await userEvent.click(screen.getByRole("button", { name: "Select all" }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: { priority: { operator: "in", value: "1,2,3" } },
			}),
		);

		await userEvent.click(screen.getByRole("button", { name: "Select none" }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			// An empty selection is inactive (matches the text-input filters'
			// blank-value convention) — it clears the query clause but leaves the
			// row configured as an `in` filter.
			expect.objectContaining({
				filters: { priority: { operator: "in", value: "" } },
			}),
		);
	});

	it("falls back to a text input with the full operator menu when the field has no real choice list", async () => {
		vi.mocked(fetchListFilterChoiceOptionsBatch).mockResolvedValue({
			priority: [{ value: "", label: "-- None --" }],
		});
		renderList("integer");

		expect(
			await screen.findByRole("textbox", {
				name: /filter value for priority/i,
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole("combobox", { name: /filter operator for priority/i }),
		).toBeInTheDocument();
	});

	it("filters a choice-backed reference column on its sys_ids, not its display field", async () => {
		const userEvent = (await import("@testing-library/user-event")).default;
		vi.mocked(fetchListFilterChoiceOptionsBatch).mockResolvedValue({
			priority: [{ value: "36c741fa", label: "Openspace" }],
		});
		vi.mocked(useGlideList).mockReturnValue(
			makeUseGlideListResult({
				records,
				total: 1,
				columns: [
					{
						name: "priority",
						label: "Priority",
						internalType: "reference",
						referenceDisplayField: "name",
						sortable: true,
						isChoice: true,
					},
				],
			}),
		);
		render(
			<NowList
				table="incident"
				columns={[{ field: "priority", label: "Priority" }]}
			/>,
		);
		await userEvent.click(
			await screen.findByRole("button", { name: /filter value for priority/i }),
		);
		await userEvent.click(screen.getByRole("checkbox", { name: "Openspace" }));
		expect(vi.mocked(useGlideList)).toHaveBeenLastCalledWith(
			"incident",
			expect.objectContaining({
				filters: { priority: { operator: "in", value: "36c741fa" } },
			}),
		);
	});

	it("skips the choice lookup and keeps a text input for reference columns", async () => {
		renderList("reference", false);

		expect(
			screen.getByRole("textbox", { name: /filter value for priority/i }),
		).toBeInTheDocument();
		expect(vi.mocked(fetchListFilterChoiceOptionsBatch)).not.toHaveBeenCalled();
	});

	it("skips the choice lookup for a non-reference column the layout marks as not choice-backed", async () => {
		// e.g. a free-text or date column — `internalType` alone can't tell us
		// this (a genuine choice field like incident's `priority` also reports a
		// plain `integer` internalType), so the gate is `isChoice`, not a
		// `!== "reference"` guess.
		renderList("string", false);

		expect(
			screen.getByRole("textbox", { name: /filter value for priority/i }),
		).toBeInTheDocument();
		expect(vi.mocked(fetchListFilterChoiceOptionsBatch)).not.toHaveBeenCalled();
	});
});
