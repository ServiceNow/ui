export type Framework = {
	/** The URL segment under /docs. */
	id: string;
	name: string;
	/** The npm package to install. */
	pkg: string;
	/** False until the framework's docs exist. */
	available: boolean;
};

export const frameworks: Framework[] = [
	{ id: "react", name: "React", pkg: "@servicenow/ui-react", available: true },
];

export const defaultFramework = frameworks[0];
