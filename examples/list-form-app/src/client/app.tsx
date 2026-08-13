import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import DaisyRoutes from "./daisy-routes";
import {
	ListPage as StyledListPage,
	NewRecordPage as StyledNewRecordPage,
	RecordPage as StyledRecordPage,
} from "./styled-routes";

export default function App() {
	return (
		<HashRouter>
			{/* Each page renders its own sticky <AppHeader> (see app-header.tsx),
			    combining that page's controls with the route toggle. */}
			<Routes>
				{/* Styled (proto CSS via component imports) */}
				<Route path="/" element={<StyledListPage />} />
				<Route path="/list/:table" element={<StyledListPage />} />
				<Route path="/create/:table" element={<StyledNewRecordPage />} />
				<Route path="/record/:table/:sysId" element={<StyledRecordPage />} />

				{/* Unstyled + DaisyUI/Karuna */}
				<Route path="/daisy/*" element={<DaisyRoutes />} />

				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
		</HashRouter>
	);
}
