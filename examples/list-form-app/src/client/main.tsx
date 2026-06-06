import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app'
import './app.css'
// The package's static stylesheet: the `--ds-*` design tokens (+ Form.css).
// Required — the components reference these tokens, and they ship only via
// this subpath export (the @layer component CSS is injected at runtime on
// package import). now-sdk bundles it into the page's JS at build time.
import '@servicenow/now-schema-ui-react/style.css'

const rootElement = document.getElementById('root')
if (rootElement) {
    ReactDOM.createRoot(rootElement).render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    )
}
