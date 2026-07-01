/**
 * DaisyUI-themed routes using unstyled components.
 *
 * Lazy-loaded from app.tsx under `#/daisy/*`. All CSS loading is managed by the
 * DaisyThemeProvider (see use-daisy-theme.tsx). The page bodies are shared with
 * the styled tree via createRoutePages (see routes.tsx); this module just
 * supplies the unstyled component set + the `/daisy` URL prefix.
 */

import { Button } from "@servicenow/react-components/unstyled/Button";
import { NowList } from "@servicenow/react-components/unstyled/NowList";
import {
	NowFormActions,
	NowFormActionsProvider,
	NowSchemaForm,
} from "@servicenow/react-components/unstyled/NowSchemaForm";
import { Navigate, Route, Routes } from "react-router-dom";
import { createRoutePages } from "./routes";
import { DaisyThemeProvider } from "./use-daisy-theme";

const { ListPage, RecordPage, NewRecordPage } = createRoutePages({
	ui: {
		Button,
		NowList,
		NowSchemaForm,
		NowFormActions,
		NowFormActionsProvider,
	},
	basePath: "/daisy",
	titleTag: (
		<>
			{" "}
			<small>(DaisyUI)</small>
		</>
	),
});

export default function DaisyRoutes() {
	return (
		<DaisyThemeProvider>
			<Routes>
				<Route path="/" element={<ListPage />} />
				<Route path="/list/:table" element={<ListPage />} />
				<Route path="/create/:table" element={<NewRecordPage />} />
				<Route path="/record/:table/:sysId" element={<RecordPage />} />
				<Route path="*" element={<Navigate to="/daisy" replace />} />
			</Routes>
		</DaisyThemeProvider>
	);
}
