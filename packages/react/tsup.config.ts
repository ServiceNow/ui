import { defineConfig } from 'tsup'

export default defineConfig({
    entry: { index: 'src/index.ts' },
    format: ['esm'],
    dts: true,
    sourcemap: true,
    clean: true,
    external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        '@servicenow/now-schema-ui-core',

        // All Radix primitive packages stay external so consumers resolve a
        // single copy from their own node_modules (avoids duplicate React
        // context across @radix-ui/react-* packages).
        /^@radix-ui\//,
    ],
})
