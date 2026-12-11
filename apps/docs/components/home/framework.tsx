"use client";

import { ToggleGroup, ToggleGroupItem } from "@servicenow/ui-react/Toggle";
import Link from "next/link";
import {
	createContext,
	type ReactNode,
	useContext,
	useMemo,
	useState,
} from "react";
import { defaultFramework, type Framework, frameworks } from "@/lib/frameworks";

const FrameworkContext = createContext<{
	framework: Framework;
	setFramework: (id: string) => void;
}>({ framework: defaultFramework, setFramework: () => {} });

/** Holds the framework the front page's install box, prompt and button follow. */
export function FrameworkProvider({ children }: { children: ReactNode }) {
	const [framework, setCurrent] = useState(defaultFramework);
	const value = useMemo(
		() => ({
			framework,
			setFramework: (id: string) => {
				const next = frameworks.find((f) => f.id === id && f.available);
				if (next) setCurrent(next);
			},
		}),
		[framework],
	);

	return (
		<FrameworkContext.Provider value={value}>
			{children}
		</FrameworkContext.Provider>
	);
}

export function useFramework() {
	return useContext(FrameworkContext);
}

export function FrameworkSwitch() {
	const { framework, setFramework } = useFramework();

	return (
		<ToggleGroup
			type="single"
			value={framework.id}
			// Clicking the active item reports "", which setFramework ignores.
			onValueChange={setFramework}
			aria-label="Client"
			className="ds-docs-home-frameworks"
		>
			{frameworks.map((f) => (
				<ToggleGroupItem key={f.id} value={f.id} disabled={!f.available}>
					{f.name}
				</ToggleGroupItem>
			))}
			<ToggleGroupItem value="others" disabled>
				Others soon
			</ToggleGroupItem>
		</ToggleGroup>
	);
}

export function GetStartedLink() {
	const { framework } = useFramework();

	return (
		<Link
			href={`/docs/${framework.id}/getting-started`}
			className="ds-docs-home-cta"
		>
			Get started
		</Link>
	);
}
