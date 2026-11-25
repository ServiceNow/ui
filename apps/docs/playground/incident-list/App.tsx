import {
	Button,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
	Field,
	Input,
	type ListRecord,
	NowForm,
	NowList,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@servicenow/nui-react";
import { MagnifyingGlassIcon } from "@servicenow/nui-react/icons";
import { useMemo, useState } from "react";
import { columns } from "./columns";
import { records } from "./data";

type Sort = "opened_desc" | "opened_asc" | "priority" | "number";

const sorters: Record<Sort, (a: ListRecord, b: ListRecord) => number> = {
	opened_desc: (a, b) =>
		value(b, "opened_at").localeCompare(value(a, "opened_at")),
	opened_asc: (a, b) =>
		value(a, "opened_at").localeCompare(value(b, "opened_at")),
	priority: (a, b) => value(a, "priority").localeCompare(value(b, "priority")),
	number: (a, b) => value(a, "number").localeCompare(value(b, "number")),
};

function value(record: ListRecord, field: string) {
	return String(record.fields[field]?.value ?? "");
}

export default function App() {
	const [search, setSearch] = useState("");
	const [sort, setSort] = useState<Sort>("opened_desc");
	const [groupBy, setGroupBy] = useState("none");
	const [open, setOpen] = useState<ListRecord | null>(null);

	// Data mode leaves searching and sorting to you. The filter row and
	// grouping run inside the list.
	const rows = useMemo(() => {
		const query = search.trim().toLowerCase();
		return records
			.filter(
				(record) =>
					!query ||
					Object.values(record.fields).some((f) =>
						String(f?.displayValue ?? "")
							.toLowerCase()
							.includes(query),
					),
			)
			.sort(sorters[sort]);
	}, [search, sort]);

	return (
		<div style={{ display: "grid", gap: 16 }}>
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: 16,
					alignItems: "end",
				}}
			>
				<Field label="Search" htmlFor="search">
					<Input
						id="search"
						startIcon={<MagnifyingGlassIcon />}
						placeholder="Number, person, summary…"
						value={search}
						onChange={(event) => setSearch(event.target.value)}
					/>
				</Field>
				<Field label="Sort by" htmlFor="sort">
					<Select value={sort} onValueChange={(next) => setSort(next as Sort)}>
						<SelectTrigger id="sort">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="opened_desc">Newest first</SelectItem>
							<SelectItem value="opened_asc">Oldest first</SelectItem>
							<SelectItem value="priority">Priority</SelectItem>
							<SelectItem value="number">Number</SelectItem>
						</SelectContent>
					</Select>
				</Field>
				<Field label="Group by" htmlFor="group">
					<Select value={groupBy} onValueChange={setGroupBy}>
						<SelectTrigger id="group">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="none">No grouping</SelectItem>
							<SelectItem value="assignment_group">Group</SelectItem>
							<SelectItem value="state">State</SelectItem>
							<SelectItem value="assigned_to">Assigned to</SelectItem>
						</SelectContent>
					</Select>
				</Field>
			</div>

			<NowList
				// defaultGroupBy is read on mount, so remount when it changes.
				key={groupBy}
				defaultGroupBy={groupBy === "none" ? undefined : groupBy}
				records={rows}
				columns={columns}
				caption={`Incidents (${rows.length})`}
				emptyMessage="No incidents match your search."
				onRowClick={setOpen}
			/>

			<Dialog
				open={open !== null}
				onOpenChange={(next) => !next && setOpen(null)}
			>
				{open && (
					<DialogContent>
						<DialogTitle>{open.fields.number?.displayValue}</DialogTitle>
						<DialogDescription>
							{open.fields.short_description?.displayValue}
						</DialogDescription>
						<NowForm
							mode="display"
							schema={{
								type: "object",
								properties: Object.fromEntries(
									columns.map((c) => [
										c.field,
										{ type: "string", title: String(c.label) },
									]),
								),
							}}
							data={Object.fromEntries(
								Object.entries(open.fields).map(([k, f]) => [
									k,
									f?.displayValue,
								]),
							)}
						/>
						<DialogFooter>
							<DialogClose asChild>
								<Button variant="secondary">Close</Button>
							</DialogClose>
						</DialogFooter>
					</DialogContent>
				)}
			</Dialog>
		</div>
	);
}
