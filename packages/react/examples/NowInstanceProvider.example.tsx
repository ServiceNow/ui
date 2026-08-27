import { NowInstanceProvider, NowList } from "@servicenow/react-components";

export default function Example() {
	// Example instance configuration for a different ServiceNow instance
	const instanceB = {
		baseUrl: "https://dev12345.service-now.com",
		getAuthHeaders: async () => ({
			Authorization: `Bearer ${await getToken()}`,
		}),
	};

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
			{/* Uses built-in defaults (same origin) */}
			<section>
				<h3>Production Instance</h3>
				<NowList
					table="incident"
					columns={[
						{ field: "number", label: "Number" },
						{ field: "short_description", label: "Description" },
					]}
					defaultLimit={5}
				/>
			</section>

			{/* Scoped to instanceB */}
			<NowInstanceProvider instance={instanceB}>
				<section>
					<h3>Development Instance</h3>
					<NowList
						table="incident"
						columns={[
							{ field: "number", label: "Number" },
							{ field: "short_description", label: "Description" },
						]}
						defaultLimit={5}
					/>
				</section>
			</NowInstanceProvider>
		</div>
	);
}

// Mock token retrieval for demonstration
async function getToken() {
	return "example-token-12345";
}
