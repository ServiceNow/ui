import { NowList } from "@servicenow/ui-react";
import { columns } from "./columns";
import { records } from "./data";

const open = records.filter((record) => record.fields.active?.value === "true");

/**
 * The incidents of the "Incident list" template in data mode: you pass the
 * rows in, and the filter row and grouping run in the browser. The list
 * neither sorts nor pages them: sort the rows yourself before passing them.
 */
export default function App() {
	return (
		<NowList
			records={open}
			caption="Open incidents"
			columns={columns}
			onRowClick={(record) => console.log("open", record.sysId)}
		/>
	);
}
