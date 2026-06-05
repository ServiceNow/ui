/**
 * Mount the playground App for the standalone (GitHub Pages / dev server)
 * build. The component itself lives in App.tsx so it can be re-mounted
 * inside a ServiceNow UI page from `examples/playground-app/`.
 *
 * Run from the workspace root:
 *     pnpm playground
 */

import { createRoot } from 'react-dom/client'
import App from './App'

const host = document.getElementById('app')
if (!host) throw new Error('#app not found')
createRoot(host).render(<App />)
