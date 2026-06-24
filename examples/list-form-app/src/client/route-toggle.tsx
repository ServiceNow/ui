/**
 * Route toggle — switch between the styled route tree and the
 * DaisyUI route tree, preserving the current table/record context.
 *
 *   styled            daisy
 *   /              ↔  /daisy
 *   /list/:t       ↔  /daisy/list/:t
 *   /record/:t/:id ↔  /daisy/record/:t/:id
 *
 * Checked = currently on a `/daisy/*` route.
 */

import { useLocation, useNavigate } from "react-router-dom";

export function RouteToggle() {
	const location = useLocation();
	const navigate = useNavigate();

	const onDaisy =
		location.pathname === "/daisy" || location.pathname.startsWith("/daisy/");

	const toggle = () => {
		const path = location.pathname;
		const next = onDaisy
			? path.replace(/^\/daisy/, "") || "/"
			: `/daisy${path === "/" ? "" : path}`;
		navigate(next);
	};

	return (
		<label
			style={{
				position: "fixed",
				top: 12,
				right: 12,
				zIndex: 1000,
				display: "inline-flex",
				alignItems: "center",
				gap: 8,
				cursor: "pointer",
				fontSize: 13,
				userSelect: "none",
			}}
		>
			<input
				type="checkbox"
				checked={onDaisy}
				onChange={toggle}
				style={{
					position: "absolute",
					width: 1,
					height: 1,
					opacity: 0,
					margin: -1,
					overflow: "hidden",
				}}
			/>
			<span
				style={{
					position: "relative",
					display: "inline-block",
					width: 36,
					height: 20,
					borderRadius: 999,
					background: onDaisy ? "#4f46e5" : "#cbd5e1",
					transition: "background 0.15s ease",
				}}
			>
				<span
					style={{
						position: "absolute",
						top: 2,
						left: 2,
						width: 16,
						height: 16,
						borderRadius: "50%",
						background: "#fff",
						boxShadow: "0 1px 2px rgba(0, 0, 0, 0.3)",
						transition: "transform 0.15s ease",
						transform: onDaisy ? "translateX(16px)" : "translateX(0)",
					}}
				/>
			</span>
			DaisyUI
		</label>
	);
}
