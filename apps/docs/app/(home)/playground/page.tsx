import type { Metadata } from "next";
import { PlaygroundLoader } from "@/components/playground/loader";
import "./playground.css";

export const metadata: Metadata = {
	title: "Playground",
	description:
		"Edit and run examples built with the ServiceNow React components, in light or dark mode.",
	alternates: { canonical: "/playground" },
};

export default function Page() {
	return <PlaygroundLoader />;
}
