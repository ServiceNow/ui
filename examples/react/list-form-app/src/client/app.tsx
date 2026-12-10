import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { ListPage, NewRecordPage, RecordPage } from "./styled-routes";

export default function App() {
	return (
		<HashRouter>
			{/* Each page renders its own sticky <AppHeader> (see app-header.tsx). */}
			<Routes>
				<Route path="/" element={<ListPage />} />
				<Route path="/list/:table" element={<ListPage />} />
				<Route path="/create/:table" element={<NewRecordPage />} />
				<Route path="/record/:table/:sysId" element={<RecordPage />} />
				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
		</HashRouter>
	);
}
