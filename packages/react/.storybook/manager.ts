import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

const theme = create({
	base: "light",
	brandTitle: "UI Components",
	brandUrl: "https://github.com/ServiceNow/ui-components",
	brandImage: "logo.png",
});

addons.setConfig({
	theme,
	// Open the "Live code editor" panel by default (its id, from
	// storybook-addon-code-editor's constants) instead of Controls/etc.
	selectedPanel: "liveCodeEditorPanel",
});
