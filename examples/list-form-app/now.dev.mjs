import {
	servicenowFrontEndPlugins,
	watch,
} from "@servicenow/isomorphic-rollup";
import { mapDaisy } from "./scripts/map-daisy.mjs";
import cssInline from "./scripts/rollup-css-inline.mjs";

export default async ({ rootDir, config, fs, path, logger, credential }) => {
	mapDaisy();
	const clientDir = path.join(rootDir, config.clientDir);
	const staticContentDir = path.join(rootDir, config.staticContentDir);
	fs.rmSync(staticContentDir, { recursive: true, force: true });
	const watcher = watch({
		fs,
		input: path.join(clientDir, "**", "*.html"),
		plugins: [
			cssInline(),
			servicenowFrontEndPlugins({
				dev: true,
				scope: config.scope,
				rootDir: clientDir,
				watchPaths: [staticContentDir],
				credential,
			}),
		],
		output: {
			dir: staticContentDir,
			sourcemap: true,
		},
	});

	return new Promise((_resolve, reject) => {
		watcher.on("event", (event) => {
			if (event.error) {
				reject(event.error);
			} else if (event.result) {
				logger.info(`Finished watch build in ${event.duration}ms`);
				event.result.close();
			}
		});
	});
};
