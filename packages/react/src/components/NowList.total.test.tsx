import type { LoadGlideListOptions } from "@servicenow/ui-sdk";
import {
	act,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { expect, it, vi } from "vitest";

vi.mock("@servicenow/ui-sdk", async (importOriginal) => ({
	...(await importOriginal<typeof import("@servicenow/ui-sdk")>()),
	loadGlideList: vi.fn(),
	fetchListFilterChoiceOptionsBatch: vi.fn().mockResolvedValue({}),
}));

import { loadGlideList } from "@servicenow/ui-sdk";
import { NowList } from "./NowList";

function resultFor(options: LoadGlideListOptions) {
	const filtered = Object.keys(options.filters ?? {}).length > 0;
	return {
		records: [
			{
				sysId: "1",
				fields: {
					short_description: {
						value: "Email server down",
						displayValue: "Email server down",
					},
				},
			},
		],
		total: filtered ? 12 : 48,
		columns: [
			{
				name: "short_description",
				label: "Short description",
				internalType: "string",
				sortable: true,
			},
		],
		tableLabel: "Incident",
		appliedSort: undefined,
	};
}

it("reports the total on load and again when an in-list filter changes it", async () => {
	vi.mocked(loadGlideList).mockImplementation(async (options) =>
		resultFor(options),
	);
	const onTotalChange = vi.fn();
	render(
		<NowList
			table="incident"
			columns={[{ field: "short_description" }]}
			onTotalChange={onTotalChange}
		/>,
	);
	await waitFor(() => expect(onTotalChange.mock.calls).toEqual([[48]]));

	const input = screen.getByRole("textbox", {
		name: /filter value for short description/i,
	});
	fireEvent.change(input, { target: { value: "email" } });
	fireEvent.keyDown(input, { key: "Enter" });
	await waitFor(() => expect(onTotalChange.mock.calls).toEqual([[48], [12]]));

	fireEvent.change(input, { target: { value: "server" } });
	fireEvent.keyDown(input, { key: "Enter" });
	await waitFor(() => expect(loadGlideList).toHaveBeenCalledTimes(3));
	await act(() => vi.mocked(loadGlideList).mock.results[2]?.value);
	expect(onTotalChange.mock.calls).toEqual([[48], [12]]);
});

it("reports the current total to a handler attached after the load", async () => {
	vi.mocked(loadGlideList).mockImplementation(async (options) =>
		resultFor(options),
	);
	const onTotalChange = vi.fn();
	const { rerender } = render(<NowList table="incident" />);
	await screen.findByText("Email server down");

	rerender(<NowList table="incident" onTotalChange={onTotalChange} />);
	await waitFor(() => expect(onTotalChange.mock.calls).toEqual([[48]]));

	rerender(<NowList table="incident" />);
	rerender(<NowList table="incident" onTotalChange={onTotalChange} />);
	await waitFor(() => expect(onTotalChange.mock.calls).toEqual([[48], [48]]));
});
