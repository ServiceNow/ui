/**
 * DaisyUI-themed routes using unstyled components, mounted at `#/daisy/*`.
 *
 * All CSS loading is managed by the DaisyThemeProvider (see
 * use-daisy-theme.tsx). The page bodies are shared with the styled tree via
 * createRoutePages (see routes.tsx); this module just supplies the unstyled
 * component set + the `/daisy` URL prefix.
 */

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
} from "@servicenow/react-components/unstyled/AlertDialog";
import { Button } from "@servicenow/react-components/unstyled/Button";
import {
	NowForm,
	NowFormActions,
	NowFormActionsProvider,
	NowFormDirtyProvider,
	useFormDirty,
} from "@servicenow/react-components/unstyled/NowForm";
import { NowList } from "@servicenow/react-components/unstyled/NowList";
import { Navigate, Route, Routes } from "react-router-dom";
import { createRoutePages } from "./routes";
import { DaisyThemeProvider } from "./use-daisy-theme";

const { ListPage, RecordPage, NewRecordPage } = createRoutePages({
	ui: {
		Button,
		NowList,
		NowForm,
		NowFormActions,
		NowFormActionsProvider,
		NowFormDirtyProvider,
		AlertDialog,
		AlertDialogContent,
		AlertDialogTitle,
		AlertDialogDescription,
		AlertDialogFooter,
		AlertDialogCancel,
		AlertDialogAction,
		useFormDirty,
	},
	basePath: "/daisy",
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
