import { NowInstanceProvider, useInstanceOptions } from "@servicenow/ui-react";
import { loadGlideList } from "@servicenow/ui-sdk";
import { useEffect, useState } from "react";

/**
 * Custom hook that fetches incidents from whichever instance is active.
 * Demonstrates passing instance options from the provider to a core API.
 */
function useIncidentCount() {
	const instance = useInstanceOptions();
	const [count, setCount] = useState<number | null>(null);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;
		setCount(null);
		setError(null);

		loadGlideList({
			table: "incident",
			query: "active=true",
			fields: ["sys_id"],
			limit: 1,
			instance,
		})
			.then((result) => {
				if (cancelled) return;
				if (result.total === undefined) setError("No count returned.");
				else setCount(result.total);
			})
			.catch((e: unknown) => {
				if (!cancelled) setError(e instanceof Error ? e.message : String(e));
			});

		return () => {
			cancelled = true;
		};
	}, [instance]);

	return { count, error };
}

function IncidentCounter({ label }: { label: string }) {
	const { count, error } = useIncidentCount();

	return (
		<div
			style={{
				padding: 12,
				border: "1px solid var(--ds-border-subtle)",
				borderRadius: 12,
			}}
		>
			<h4>{label}</h4>
			{error ? (
				<p style={{ color: "red" }}>Error: {error}</p>
			) : count === null ? (
				<p>Loading...</p>
			) : (
				<p>
					<strong>{count}</strong> active incidents
				</p>
			)}
		</div>
	);
}

export default function Example() {
	const devInstance = {
		baseUrl: "https://dev12345.service-now.com",
		getAuthHeaders: async () => ({
			Authorization: "Bearer dev-token",
		}),
	};

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
			<IncidentCounter label="Production Instance" />

			<NowInstanceProvider instance={devInstance}>
				<IncidentCounter label="Development Instance" />
			</NowInstanceProvider>
		</div>
	);
}
