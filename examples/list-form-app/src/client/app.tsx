import { lazy, Suspense } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";

const StyledListPage = lazy(() =>
	import("./styled-routes").then((m) => ({ default: m.ListPage })),
);
const StyledRecordPage = lazy(() =>
	import("./styled-routes").then((m) => ({ default: m.RecordPage })),
);
const StyledNewRecordPage = lazy(() =>
	import("./styled-routes").then((m) => ({ default: m.NewRecordPage })),
);
const DaisyRoutes = lazy(() => import("./daisy-routes"));

export default function App() {
	return (
		<HashRouter>
			{/* Each page renders its own sticky <AppHeader> (see app-header.tsx),
			    combining that page's controls with the route toggle. */}
			<Suspense>
				<Routes>
					{/* Styled (proto CSS via component imports — lazy-loaded) */}
					<Route path="/" element={<StyledListPage />} />
					<Route path="/list/:table" element={<StyledListPage />} />
					<Route path="/create/:table" element={<StyledNewRecordPage />} />
					<Route path="/record/:table/:sysId" element={<StyledRecordPage />} />

					{/* Unstyled + DaisyUI/Karuna (CSS loaded only on these routes) */}
					<Route path="/daisy/*" element={<DaisyRoutes />} />

					<Route path="*" element={<Navigate to="/" replace />} />
				</Routes>
			</Suspense>
		</HashRouter>
	);
}
