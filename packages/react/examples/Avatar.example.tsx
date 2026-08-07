import { PersonIcon } from "@radix-ui/react-icons";
import { Avatar } from "@servicenow/react-components/Avatar";

export default function Example() {
	return (
		<div style={{ display: "flex", gap: 8, alignItems: "center" }}>
			{/* Image, with initials shown until it loads (or if it fails). */}
			<Avatar
				src="/api/now/attachment/8f2c/file"
				alt="Abel Tuter"
				fallback="AT"
			/>

			{/* No image — initials only. The name is beside it, so no alt text. */}
			<Avatar fallback="BB" size="sm" />
			<Avatar fallback="CC" size="lg" />

			{/* Unknown user. */}
			<Avatar fallback={<PersonIcon />} />
		</div>
	);
}
