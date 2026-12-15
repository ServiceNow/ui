import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Skeleton } from "./Skeleton";

describe("Skeleton", () => {
	it("renders a bar hidden from assistive tech", () => {
		const { container } = render(<Skeleton className="extra" />);
		const bar = container.firstElementChild;
		expect(bar).toHaveClass("ds-skeleton", "extra");
		expect(bar).toHaveAttribute("aria-hidden", "true");
	});

	it("applies width, height and radius as inline styles", () => {
		const { container } = render(
			<Skeleton width="8rem" height={40} radius="50%" />,
		);
		expect(container.firstElementChild).toHaveStyle({
			width: "8rem",
			height: "40px",
			borderRadius: "50%",
		});
	});
});
