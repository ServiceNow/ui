import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app'
import './app.css'
import '@servicenow/now-schema-ui-react/style.css'

const rootElement = document.getElementById('root')
if (rootElement) {
    ReactDOM.createRoot(rootElement).render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    )
}
