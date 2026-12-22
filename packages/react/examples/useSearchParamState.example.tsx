import { Button } from "@servicenow/ui-react/Button";
import { useSearchParamState } from "@servicenow/ui-react/hooks/useSearchParamState";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@servicenow/ui-react/Tabs";

const parseFloor = (raw: string) => Number.parseInt(raw, 10) || 1;

export default function Example() {
	const [tab, setTab] = useSearchParamState("tab", "details");
	const [floor, setFloor] = useSearchParamState("floor", 1, {
		parse: parseFloor,
		history: "push",
	});

	return (
		<div style={{ display: "grid", gap: 16 }}>
			<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
				<Button
					size="sm"
					variant="secondary"
					disabled={floor <= 1}
					onClick={() => setFloor((current) => current - 1)}
				>
					Down
				</Button>
				<span>Floor {floor}</span>
				<Button
					size="sm"
					variant="secondary"
					onClick={() => setFloor((current) => current + 1)}
				>
					Up
				</Button>
			</div>

			<Tabs value={tab} onValueChange={setTab}>
				<TabsList>
					<TabsTrigger value="details">Details</TabsTrigger>
					<TabsTrigger value="bookings">Bookings</TabsTrigger>
				</TabsList>
				<TabsContent value="details">
					<p>Desks on floor {floor}.</p>
				</TabsContent>
				<TabsContent value="bookings">
					<p>Bookings on floor {floor}.</p>
				</TabsContent>
			</Tabs>
		</div>
	);
}
