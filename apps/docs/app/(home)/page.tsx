import Link from "next/link";
import type { ReactNode } from "react";
import {
	AgentPrompt,
	ListExample,
	StylingExample,
	ThemeExample,
} from "@/components/home/examples";
import { InstallCommand } from "@/components/home/install-command";
import { RecordShowcase } from "@/components/home/record-showcase";
import "./home.css";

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
		<div className="nui-home">
			<section className="nui-home-hero">
				<div className="nui-home-intro">
					<h1>UI components for ServiceNow apps</h1>
					<p>
						Build the client side of a now-sdk app with Horizon components, from
						buttons and menus to forms and lists that load and save their own
						records.
					</p>
					<div className="nui-home-actions">
						<Link href="/docs/react/getting-started" className="nui-home-cta">
							Get started
						</Link>
						<InstallCommand />
					</div>
					<p className="nui-home-note">
						Not on npm yet. This command works once the package is released.
					</p>
					<AgentPrompt />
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
				title="Build forms and lists"
				href="/docs/react/components/now-list"
				example={<ListExample />}
			>
				<p>
					NowForm loads, renders, and saves a Glide record. NowList shows a
					table's records with filters and a pager. Both also run on a schema or
					data you pass in.
				</p>
				<p className="nui-home-row-note">
					This site has no instance behind it, so the list runs on sample data.
				</p>
			</Row>

			<Row
				flip
				title="Choose styled or unstyled"
				href="/docs/react/styling#styled-or-unstyled"
				example={<StylingExample />}
			>
				<p>
					Every component also has an unstyled entry. It keeps the behavior, the
					ARIA wiring, and the <code>ds-*</code> class names, so you style it
					with your own CSS.
				</p>
			</Row>

			<Row
				title="Theme with Horizon tokens"
				href="/docs/react/styling#design-tokens"
				example={<ThemeExample />}
			>
				<p>
					Colors, spacing, and radii are <code>--ds-*</code> custom properties.
					Override one on any element to rebrand everything inside it. Set{" "}
					<code>data-density</code> to tighten or loosen the spacing, and{" "}
					<code>data-theme="dark"</code> for the dark palette.
				</p>
			</Row>
		</div>
	);
}
