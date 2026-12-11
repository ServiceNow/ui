"use client";

import { Component, type ReactNode } from "react";

export class PreviewBoundary extends Component<
	{ children: ReactNode; onError: (error: Error) => void },
	{ error: Error | null }
> {
	state = { error: null as Error | null };

	static getDerivedStateFromError(error: Error) {
		return { error };
	}

	componentDidCatch(error: Error) {
		this.props.onError(error);
	}

	render() {
		const { error } = this.state;
		if (error) {
			return (
				<ErrorPanel title="The preview crashed while rendering">
					{error.message}
				</ErrorPanel>
			);
		}
		return this.props.children;
	}
}

export function ErrorPanel({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<div role="alert" className="ds-docs-pg-error">
			<strong>{title}</strong>
			<pre>{children}</pre>
		</div>
	);
}
