import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

const theme = create({
	base: "light",
	brandTitle: "ServiceNow UI Components",
	brandUrl: "https://github.com/ServiceNow/ui-components",
	// Omit brandImage to remove the default Storybook logo entirely.
});

addons.setConfig({
	theme,
	// Open the "Live code editor" panel by default (its id, from
	// storybook-addon-code-editor's constants) instead of Controls/etc.
	selectedPanel: "liveCodeEditorPanel",
});
