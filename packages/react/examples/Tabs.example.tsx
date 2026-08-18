import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@servicenow/react-components/Tabs";

export default function Example() {
	return (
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
	);
}
