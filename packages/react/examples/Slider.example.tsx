import { Slider } from "@servicenow/react-components/Slider";
import { useState } from "react";

export default function Example() {
	const [threshold, setThreshold] = useState([80]);
	const [range, setRange] = useState([20, 60]);

	return (
		<div style={{ display: "grid", gap: 24, maxWidth: 360 }}>
			<div>
				<label htmlFor="threshold">Alert threshold: {threshold[0]}%</label>
				<Slider
					id="threshold"
					value={threshold}
					onValueChange={setThreshold}
					max={100}
					step={5}
				/>
			</div>

			{/* Two values in the array renders a range with two thumbs. */}
			<div>
				<span>
					Age in days: {range[0]}–{range[1]}
				</span>
				<Slider value={range} onValueChange={setRange} max={90} />
			</div>
		</div>
	);
}
