import type { StorybookConfig } from "@storybook/react-vite";
import { getCodeEditorStaticDirs } from "storybook-addon-code-editor/getStaticDirs";
import { getInstanceProxyConfig } from "./instance-proxy.ts";

const config: StorybookConfig = {
	stories: ["../src/**/*.stories.@(ts|tsx)"],
	addons: ["storybook-addon-code-editor"],
	staticDirs: [...getCodeEditorStaticDirs(), "./static"],
	framework: {
		name: "@storybook/react-vite",
		options: {},
	},
	features: {
		sidebarOnboardingChecklist: false,
	},
	viteFinal: (config, options) => {
		if (process.env.SB_BASE) {
			config.base = process.env.SB_BASE;
		}
		// Dev-server-only: `storybook build` has no dev server to proxy through.
		// `@storybook/addon-vitest`'s interaction-test runner also reports
		// configType "DEVELOPMENT" (it reuses the same Vite config to spin up
		// its Playwright browser), so exclude it explicitly — tests never hit
		// a real instance and shouldn't wire up (or log) this proxy.
		if (options.configType === "DEVELOPMENT" && !process.env.VITEST) {
			config.server = {
				...config.server,
				proxy: { ...config.server?.proxy, ...getInstanceProxyConfig() },
			};
		}
		return config;
	},
};

export default config;
