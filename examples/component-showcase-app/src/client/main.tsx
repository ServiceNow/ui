import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app";
import "./app.css";
// Note: do NOT import '@servicenow/react-components/style.css' here. The
// now-sdk build can't emit a stylesheet from outside the client dir (it tries
// to emit a relative-path asset, which Rollup rejects). The package injects all
// its styles — `--ds-*` tokens, Form.css, and the @layer component CSS — at
// runtime on import instead, so this app is fully styled without it.

const rootElement = document.getElementById("root");
if (rootElement) {
	ReactDOM.createRoot(rootElement).render(
		<React.StrictMode>
			<App />
		</React.StrictMode>,
	);
}
