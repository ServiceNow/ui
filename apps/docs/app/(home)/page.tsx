import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ComponentExplorer } from "@/components/home/component-explorer";
import {
	ListExample,
	StylingExample,
	ThemeExample,
} from "@/components/home/examples";
import {
	FrameworkProvider,
	FrameworkSwitch,
	GetStartedLink,
} from "@/components/home/framework";
import { InstallCommand } from "@/components/home/install-command";
import { RecordShowcase } from "@/components/home/record-showcase";
import "./home.css";

export const metadata: Metadata = {
	title: "UI components for ServiceNow apps",
	description:
		"Build the client side of a now-sdk app with Horizon components, from buttons and menus to forms and lists that load and save their own records.",
	alternates: { canonical: "/" },
};

function Row({
	title,
	href,
	children,
	example,
	flip = false,
}: {
	flip?: boolean;
	title: string;
	href: string;
	children: ReactNode;
	example: ReactNode;
}) {
	return (
		<section className="nui-home-row" data-flip={flip || undefined}>
			<div className="nui-home-row-text">
				<h2>
					<Link href={href}>
						{title}
						<span aria-hidden="true" className="nui-home-arrow">
							→
						</span>
					</Link>
				</h2>
				{children}
			</div>
			<div className="nui-home-row-example">
				<div className="nui-home-frame">{example}</div>
			</div>
		</section>
	);
}

export default function HomePage() {
	return (
		<FrameworkProvider>
			<div className="nui-home">
				<section className="nui-home-hero">
					<div className="nui-home-intro">
						<h1>UI components for ServiceNow apps</h1>
						<p>
							Build the client side of a now-sdk app with Horizon components,
							from buttons and menus to forms and lists that load and save their
							own records.
						</p>
						<Link href="/docs" className="nui-home-discover">
							Discover more
							<span aria-hidden="true" className="nui-home-chevron">
								›
							</span>
						</Link>
						<p className="nui-home-pick">
							One library, many clients. Pick yours to get started.
						</p>
						<FrameworkSwitch />
						<div className="nui-home-actions">
							<GetStartedLink />
							<InstallCommand />
						</div>
					</div>
					<div className="nui-home-stage">
						<div aria-hidden="true" className="nui-home-glow">
							<span />
							<span />
							<span />
						</div>
						<RecordShowcase />
					</div>
				</section>

				<Row
					title="Connect forms and lists to your instance"
					href="/docs/react/components/now-list"
					example={<ListExample />}
				>
					<p>
						Point NowForm and NowList at a table, and they load its fields and
						records from the instance your app runs on, or from a schema and
						data you pass in. NowForm edits a record and saves the changes back.
						NowList shows records with filters and a pager.
					</p>
				</Row>

				<ComponentExplorer />

				<Row
					flip
					title="Choose styled or unstyled"
					href="/docs/react/styling#styled-or-unstyled"
					example={<StylingExample />}
				>
					<p>
						Every component also has an unstyled entry. It keeps the behavior,
						the ARIA wiring, and the <code>ds-*</code> class names, so you style
						it with your own CSS.
					</p>
				</Row>

				<Row
					title="Theme with Horizon tokens"
					href="/docs/react/styling#design-tokens"
					example={<ThemeExample />}
				>
					<p>
						Colors, spacing, and radii are <code>--ds-*</code> custom
						properties. Override one on any element to rebrand everything inside
						it. Set <code>data-density</code> to tighten or loosen the spacing,
						and <code>data-theme="dark"</code> for the dark palette.
					</p>
				</Row>
			</div>
		</FrameworkProvider>
	);
}
