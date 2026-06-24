import {
	glob,
	rollup,
	servicenowFrontEndPlugins,
	uiPageSourceManifest,
} from "@servicenow/isomorphic-rollup";
import { mapDaisy } from "./scripts/map-daisy.mjs";
import cssInline from "./scripts/rollup-css-inline.mjs";

/**
 * Prebuild step: rolls the client HTML/TSX into static-content/ before
 * now-sdk packs the rest of the application. The client imports NowList +
 * NowSchemaForm from `@servicenow/react-components`, so rollup bundles
 * the published package's components into this UI page.
 */
export default async ({
	rootDir,
	config,
	fs,
	path,
	logger,
	registerExplicitId,
}) => {
	mapDaisy();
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
		onwarn(warning, warn) {
			if (warning.code === "MODULE_LEVEL_DIRECTIVE") return;
			warn(warning);
		},
		plugins: [
			cssInline(),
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
