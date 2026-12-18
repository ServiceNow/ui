import { act, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, it, vi } from "vitest";

vi.mock("@servicenow/ui-sdk", async (importOriginal) => ({
	...(await importOriginal<typeof import("@servicenow/ui-sdk")>()),
	loadGlideList: vi.fn(),
	fetchListFilterChoiceOptionsBatch: vi.fn().mockResolvedValue({}),
}));

import { loadGlideList } from "@servicenow/ui-sdk";
import { NowList, type NowListHandle } from "./NowList";

function result(number: string) {
	return {
		records: [
			{
				sysId: number,
				fields: { number: { value: number, displayValue: number } },
			},
		],
		total: 1,
		columns: [
			{
				name: "number",
				label: "Number",
				internalType: "string",
				sortable: true,
			},
		],
		tableLabel: "Incident",
		appliedSort: undefined,
	};
}

it("reports loading, reloads through the ref, and settles on unmount", async () => {
	vi.mocked(loadGlideList).mockResolvedValue(result("INC001"));
	const ref = createRef<NowListHandle>();
	const onLoadingChange = vi.fn();
	const { unmount } = render(
		<NowList
			table="incident"
			columns={[{ field: "number" }]}
			ref={ref}
			onLoadingChange={onLoadingChange}
		/>,
	);
	await screen.findByText("INC001");
	expect(onLoadingChange.mock.calls).toEqual([[true], [false]]);

	vi.mocked(loadGlideList).mockResolvedValue(result("INC002"));
	await act(() => ref.current?.reload());

	expect(screen.getByText("INC002")).toBeInTheDocument();
	expect(onLoadingChange.mock.calls).toEqual([
		[true],
		[false],
		[true],
		[false],
	]);

	vi.mocked(loadGlideList).mockReturnValue(new Promise(() => {}));
	act(() => {
		void ref.current?.reload();
	});
	unmount();
	expect(onLoadingChange.mock.calls.slice(4)).toEqual([[true], [false]]);
});
