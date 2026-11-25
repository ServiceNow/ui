export type Range = "7d" | "30d" | "90d";

export type Kpi = {
	label: string;
	value: number;
	unit?: string;
	/** Change from the previous period, in percent. */
	change: number;
	/** Whether a rise is good news. */
	higherIsBetter: boolean;
};

export type Day = { label: string; opened: number; resolved: number };

export type Sla = { name: string; elapsed: number };

const days = { "7d": 7, "30d": 30, "90d": 90 };

/** Fake but stable numbers: the same range always gives the same data. */
function wave(i: number, base: number, swing: number) {
	return Math.round(base + swing * Math.sin(i * 0.9) + (i % 3) * 2);
}

export function load(range: Range) {
	const n = days[range];
	const buckets = Math.min(n, 14);
	const scale = n / buckets;

	const trend: Day[] = Array.from({ length: buckets }, (_, i) => {
		const date = new Date(Date.UTC(2026, 10, 24 - (buckets - 1 - i) * scale));
		return {
			label: date.toLocaleDateString(undefined, {
				month: "short",
				day: "numeric",
			}),
			opened: Math.round(wave(i, 24, 9) * scale),
			resolved: Math.round(wave(i + 2, 22, 8) * scale),
		};
	});

	const opened = trend.reduce((sum, d) => sum + d.opened, 0);
	const resolved = trend.reduce((sum, d) => sum + d.resolved, 0);

	const kpis: Kpi[] = [
		{
			label: "Open incidents",
			value: Math.max(opened - resolved, 12),
			change: 8,
			higherIsBetter: false,
		},
		{ label: "Resolved", value: resolved, change: 12, higherIsBetter: true },
		{
			label: "Mean time to resolve",
			value: range === "7d" ? 5.2 : 6.8,
			unit: "h",
			change: -4,
			higherIsBetter: false,
		},
		{ label: "CSAT", value: 4.6, unit: "/ 5", change: 2, higherIsBetter: true },
	];

	const slas: Sla[] = [
		{ name: "INC0010041 · Email is down", elapsed: 97 },
		{ name: "INC0010037 · VPN drops every few minutes", elapsed: 84 },
		{ name: "INC0010052 · Shared drive is read-only", elapsed: 61 },
		{ name: "INC0010058 · Badge reader rejects my card", elapsed: 35 },
	];

	return { trend, kpis, slas };
}
