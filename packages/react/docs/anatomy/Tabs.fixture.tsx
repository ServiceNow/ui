import * as TabsModule from "../../src/components/Tabs";
import type { AnatomyFixture } from "./types";

const { Tabs, TabsContent, TabsList, TabsTrigger } = TabsModule;

export default {
	module: TabsModule,
	render: () => (
		<Tabs data-anatomy="Tabs" value="details">
			<TabsList data-anatomy="TabsList">
				<TabsTrigger data-anatomy="TabsTrigger" value="details">
					Details
				</TabsTrigger>
				<TabsTrigger value="notes">Work notes</TabsTrigger>
			</TabsList>
			<TabsContent data-anatomy="TabsContent" value="details">
				VPN drops every few minutes.
			</TabsContent>
			<TabsContent value="notes">
				Escalated after the second callback.
			</TabsContent>
		</Tabs>
	),
} satisfies AnatomyFixture;
