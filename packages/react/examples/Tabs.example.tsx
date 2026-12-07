import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@servicenow/ui-react/Tabs";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 24 }}>
			<Tabs defaultValue="details">
				<TabsList>
					<TabsTrigger value="details">Details</TabsTrigger>
					<TabsTrigger value="notes">Work notes</TabsTrigger>
					<TabsTrigger value="related">Related records</TabsTrigger>
					<TabsTrigger value="audit" disabled>
						Audit
					</TabsTrigger>
				</TabsList>

				<TabsContent value="details">
					<p>VPN drops every few minutes from the Munich office.</p>
				</TabsContent>
				<TabsContent value="notes">
					<p>Escalated after the second callback.</p>
				</TabsContent>
				<TabsContent value="related">
					<p>No related records.</p>
				</TabsContent>
				<TabsContent value="audit">
					<p>Audit history is unavailable.</p>
				</TabsContent>
			</Tabs>

			{/* `orientation="vertical"` stacks the triggers beside the panels.
			    Up and Down arrows then move between tabs. */}
			<Tabs defaultValue="general" orientation="vertical">
				<TabsList aria-label="Settings sections">
					<TabsTrigger value="general">General</TabsTrigger>
					<TabsTrigger value="notifications">Notifications</TabsTrigger>
				</TabsList>
				<TabsContent value="general">
					<p>Name, timezone, and language.</p>
				</TabsContent>
				<TabsContent value="notifications">
					<p>Email and push preferences.</p>
				</TabsContent>
			</Tabs>
		</div>
	);
}
