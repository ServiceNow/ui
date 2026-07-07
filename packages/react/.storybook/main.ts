import type { StorybookConfig } from "@storybook/react-vite";
import { getCodeEditorStaticDirs } from "storybook-addon-code-editor/getStaticDirs";

const config: StorybookConfig = {
	stories: ["../src/**/*.stories.@(ts|tsx)"],
	addons: ["storybook-addon-code-editor", "@storybook/addon-vitest"],
	staticDirs: [...getCodeEditorStaticDirs()],
	framework: {
		name: "@storybook/react-vite",
		options: {},
	},
	features: {
		sidebarOnboardingChecklist: false,
	},
	viteFinal: (config) => {
		if (process.env.SB_BASE) {
			config.base = process.env.SB_BASE;
		}
		return config;
	},
};

export default config;
