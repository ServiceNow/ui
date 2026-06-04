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
        '@servicenow/now-schema-ui-glide',
        '@radix-ui/themes',
    ],
})
