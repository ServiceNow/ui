/**
 * Mounts the @servicenow/now-schema-ui playground inside a ServiceNow UI
 * page. The App component lives in /playground/App.tsx — imported via
 * relative path so rollup transpiles it as part of this bundle. The
 * playground's mock-vs-real branch detects `window.g_ck` at runtime and
 * routes table-mode JSX through the real Glide loader.
 */
import App from '../../../../playground/App'
export default App
