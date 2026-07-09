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
		if (options.configType === "DEVELOPMENT") {
			config.server = {
				...config.server,
				proxy: { ...config.server?.proxy, ...getInstanceProxyConfig() },
			};
		}
		return config;
	},
};

export default config;
