import type { NowFormSchemaProps } from "@servicenow/nui-react";

export type Asset = {
	id: string;
	name: string;
	model: string;
	status: "in_use" | "in_stock" | "repair" | "retired";
	owner: string;
	cost: number;
	warranty: string;
	notes: string;
};

export const statusLabels: Record<Asset["status"], string> = {
	in_use: "In use",
	in_stock: "In stock",
	repair: "In repair",
	retired: "Retired",
};

export const assets: Asset[] = [
	{
		id: "a1",
		name: "P1000479",
		model: "MacBook Pro 14",
		status: "in_use",
		owner: "Abel Tuter",
		cost: 2399,
		warranty: "2027-03-01",
		notes: "",
	},
	{
		id: "a2",
		name: "P1000512",
		model: "ThinkPad X1 Carbon",
		status: "repair",
		owner: "Beth Anglin",
		cost: 1899,
		warranty: "2026-12-15",
		notes: "Keyboard replacement ordered.",
	},
	{
		id: "a3",
		name: "P1000533",
		model: "Dell U2723QE",
		status: "in_stock",
		owner: "",
		cost: 579,
		warranty: "2028-06-30",
		notes: "",
	},
	{
		id: "a4",
		name: "P1000601",
		model: "iPhone 16",
		status: "in_use",
		owner: "Fred Luddy",
		cost: 999,
		warranty: "2027-09-20",
		notes: "",
	},
	{
		id: "a5",
		name: "P1000622",
		model: "Surface Laptop 7",
		status: "retired",
		owner: "",
		cost: 1499,
		warranty: "2025-01-10",
		notes: "Wiped and recycled.",
	},
	{
		id: "a6",
		name: "P1000640",
		model: "MacBook Air 13",
		status: "in_use",
		owner: "Charlie Whitherspoon",
		cost: 1299,
		warranty: "2027-11-02",
		notes: "",
	},
];

export const schema: NowFormSchemaProps["schema"] = {
	type: "object",
	required: ["model", "status"],
	properties: {
		name: { type: "string", title: "Asset tag" },
		model: { type: "string", title: "Model", maxLength: 80 },
		status: {
			type: "string",
			title: "Status",
			oneOf: Object.entries(statusLabels).map(([value, title]) => ({
				const: value,
				title,
			})),
		},
		owner: { type: "string", title: "Assigned to" },
		cost: { type: "number", title: "Cost (USD)", minimum: 0 },
		warranty: { type: "string", format: "date", title: "Warranty expires" },
		notes: { type: "string", title: "Notes" },
	},
};
