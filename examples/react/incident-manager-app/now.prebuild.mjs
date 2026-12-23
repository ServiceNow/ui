import {
	glob,
	rollup,
	servicenowFrontEndPlugins,
	uiPageSourceManifest,
} from "@servicenow/isomorphic-rollup";

/**
 * Prebuild step: builds the client assets before now-sdk runs the rest of the build.
 * now-sdk calls the exported async function with the build modules and waits for its Promise.
 * To run more than one prebuild step, export an array of functions.
 */
export default async ({
	rootDir,
	config,
	fs,
	path,
	logger,
	registerExplicitId,
}) => {
	const clientDir = path.join(rootDir, config.clientDir);
	const htmlFilePattern = path.join(clientDir, "**", "*.html");
	const htmlFiles = await glob(htmlFilePattern, { fs });
	if (!htmlFiles.length) {
		logger.warn(`No HTML files found in ${clientDir}, skipping UI build.`);
		return;
	}

	const staticContentDir = path.join(rootDir, config.staticContentDir);
	fs.rmSync(staticContentDir, { recursive: true, force: true });

	const rollupBundle = await rollup({
		fs,
		input: htmlFilePattern,
		plugins: [
			servicenowFrontEndPlugins({
				scope: config.scope,
				rootDir: clientDir,
				registerExplicitId,
			}),
			uiPageSourceManifest({
				rootDir,
				clientDir,
				// Uncomment and edit to override which files are tracked in the source artifact.
				// excludePatterns: [
				//     '**/node_modules/**',
				//     '**/dist/**',
				//     '**/build/**',
				//     '**/.now/**',
				//     '**/.git/**',
				//     '**/*.min.js',
				//     '**/*.bundle.js',
				// ],
			}),
		],
	});
	const rollupOutput = await rollupBundle.write({
		dir: staticContentDir,
		sourcemap: true,
	});
	rollupOutput.output.forEach((file) => {
		if (file.type === "asset") {
			logger.info(
				`Bundled asset: ${file.fileName} (${file.source.length} bytes)`,
			);
		} else if (file.type === "chunk") {
			logger.info(
				`Bundled chunk: ${file.fileName} (${file.code.length} bytes)`,
			);
		}
	});
};
