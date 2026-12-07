import { Slider } from "@servicenow/ui-react/Slider";
import { useState } from "react";

export default function Example() {
	const [threshold, setThreshold] = useState([80]);
	const [range, setRange] = useState([20, 60]);

	return (
		<div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 480 }}>
			<Slider
				label={`Alert threshold: ${threshold[0]}%`}
				value={threshold}
				onValueChange={setThreshold}
				max={100}
				step={5}
			/>

			{/* Two values in the array renders a range with two thumbs. */}
			<Slider
				label={`Age in days: ${range[0]}–${range[1]}`}
				thumbLabels={["Minimum age", "Maximum age"]}
				value={range}
				onValueChange={setRange}
				max={90}
			/>
		</div>
	);
}
