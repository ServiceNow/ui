import { NowInstanceProvider, NowList } from "@servicenow/ui-react";
import { columns } from "./columns";
import { mockInstance } from "./mockInstance";

/**
 * The NowList docs example, unchanged except for the provider: in a now-sdk
 * app the list talks to the instance it runs on, here to mockInstance.ts.
 */
export default function App() {
	return (
		<NowInstanceProvider instance={mockInstance}>
			{/* Table mode: the list fetches its own rows, and sorting, filtering,
			    grouping, and paging all happen server-side. */}
			<NowList
				table="incident"
				query="active=true"
				caption="Open incidents"
				defaultLimit={10}
				defaultSort={{ field: "number", dir: "desc" }}
				columns={columns}
				onRowClick={(record) => console.log("open", record.sysId)}
			/>
		</NowInstanceProvider>
	);
}
