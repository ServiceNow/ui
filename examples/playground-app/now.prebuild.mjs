import { servicenowFrontEndPlugins, rollup, glob, uiPageSourceManifest } from '@servicenow/isomorphic-rollup'

/**
 * Prebuild step: rolls the client HTML/TSX into static-content/ before
 * now-sdk packs the rest of the application. The client's `app.tsx`
 * imports the playground App via a relative path
 * (`../../../../playground/App`), so rollup transpiles the playground's
 * TSX too — no separate build step on the playground side.
 */
export default async ({ rootDir, config, fs, path, logger, registerExplicitId }) => {
    const clientDir = path.join(rootDir, config.clientDir)
    const htmlFilePattern = path.join(clientDir, '**', '*.html')
    const htmlFiles = await glob(htmlFilePattern, { fs })
    if (!htmlFiles.length) {
        logger.warn(`No HTML files found in ${clientDir}, skipping UI build.`)
        return
    }

    const staticContentDir = path.join(rootDir, config.staticContentDir)
    fs.rmSync(staticContentDir, { recursive: true, force: true })

    const rollupBundle = await rollup({
        fs,
        input: htmlFilePattern,
        onwarn(warning, warn) {
            if (warning.code === 'MODULE_LEVEL_DIRECTIVE') return
            warn(warning)
        },
        plugins: [
            servicenowFrontEndPlugins({
                scope: config.scope,
                rootDir: clientDir,
                registerExplicitId,
            }),
            uiPageSourceManifest({
                rootDir,
                clientDir,
            }),
        ],
    })
    const rollupOutput = await rollupBundle.write({
        dir: staticContentDir,
        sourcemap: true,
    })
    rollupOutput.output.forEach((file) => {
        if (file.type === 'asset') {
            logger.info(`Bundled asset: ${file.fileName} (${file.source.length} bytes)`)
        } else if (file.type === 'chunk') {
            logger.info(`Bundled chunk: ${file.fileName} (${file.code.length} bytes)`)
        }
    })
}
