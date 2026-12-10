import { Avatar } from "@servicenow/ui-react/Avatar";
import { PersonIcon } from "@servicenow/ui-react/icons";

// In an app, `src` is usually an attachment URL such as
// /api/now/attachment/<sys_id>/file. An inline image keeps this example
// self-contained.
const PHOTO = `data:image/svg+xml,${encodeURIComponent(
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
		<rect width="96" height="96" fill="#5b8def"/>
		<circle cx="48" cy="38" r="18" fill="#f3d2b8"/>
		<path d="M14 96c4-20 18-30 34-30s30 10 34 30z" fill="#1f3a68"/>
		<path d="M30 36c0-14 8-22 18-22s18 8 18 22c-4-6-10-9-18-9s-14 3-18 9z" fill="#3b2a20"/>
	</svg>`,
)}`;

export default function Example() {
	return (
		<div
			style={{
				display: "flex",
				flexWrap: "wrap",
				gap: 8,
				alignItems: "center",
			}}
		>
			{/* Image, with initials shown until it loads. */}
			<Avatar src={PHOTO} alt="Abel Tuter" fallback="AT" />

			{/* This image doesn't exist, so the initials stay. */}
			<Avatar src="/missing-avatar.png" alt="Beth Anglin" fallback="BA" />

			{/* No image, initials only. The name is beside it, so no alt text. */}
			<Avatar fallback="BB" size="sm" />
			<Avatar fallback="CC" size="lg" />

			{/* Unknown user. */}
			<Avatar fallback={<PersonIcon />} />
		</div>
	);
}
