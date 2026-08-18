import {
	FontBoldIcon,
	FontItalicIcon,
	ListBulletIcon,
} from "@radix-ui/react-icons";
import {
	Toggle,
	ToggleGroup,
	ToggleGroupItem,
} from "@servicenow/react-components/Toggle";
import { useState } from "react";

export default function Example() {
	const [bold, setBold] = useState(false);
	const [marks, setMarks] = useState<string[]>(["italic"]);
	const [density, setDensity] = useState("comfortable");

	return (
		<div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
			{/* Standalone two-state button. */}
			<Toggle pressed={bold} onPressedChange={setBold} aria-label="Bold">
				<FontBoldIcon />
			</Toggle>

			{/* Multi-select: `value` is an array. */}
			<ToggleGroup type="multiple" value={marks} onValueChange={setMarks}>
				<ToggleGroupItem value="bold" aria-label="Bold">
					<FontBoldIcon />
				</ToggleGroupItem>
				<ToggleGroupItem value="italic" aria-label="Italic">
					<FontItalicIcon />
				</ToggleGroupItem>
				<ToggleGroupItem value="list" aria-label="Bulleted list">
					<ListBulletIcon />
				</ToggleGroupItem>
			</ToggleGroup>

			{/* Single-select: `value` is a string, like a radio group. */}
			<ToggleGroup type="single" value={density} onValueChange={setDensity}>
				<ToggleGroupItem value="compact">Compact</ToggleGroupItem>
				<ToggleGroupItem value="comfortable">Comfortable</ToggleGroupItem>
			</ToggleGroup>
		</div>
	);
}
