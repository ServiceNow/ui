// Side-effect CSS imports. esbuild bundles these natively; TS just needs
// to know they're valid module specifiers.
declare module '*.css'
declare module '@servicenow/now-schema-ui-react/style.css'
