import { DateStepper } from "@servicenow/ui-react/DateStepper";
import { useState } from "react";

export default function Example() {
	const [day, setDay] = useState(() => new Date());

	return (
		<div style={{ display: "grid", gap: 16 }}>
			<DateStepper
				aria-label="Bookings for"
				value={day}
				onValueChange={setDay}
			/>

			{/* Pass translated labels, a locale, and format options for other languages. */}
			<DateStepper
				aria-label="Buchungen am"
				value={day}
				onValueChange={setDay}
				locale="de-DE"
				format={{ weekday: "long", day: "numeric", month: "long" }}
				labels={{
					previous: "Vorheriger Tag",
					next: "Nächster Tag",
					today: "Heute",
				}}
				size="sm"
			/>
		</div>
	);
}
