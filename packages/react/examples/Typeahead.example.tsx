import { Field } from "@servicenow/react-components/Input";
import {
	Typeahead,
	type TypeaheadOption,
} from "@servicenow/react-components/Typeahead";
import { useCallback, useEffect, useRef, useState } from "react";

type User = TypeaheadOption & { department: string };

/** Stand-in for a real fetch. */
async function searchUsers(query: string): Promise<User[]> {
	const all: User[] = [
		{ value: "8f2c", label: "Abel Tuter", department: "Network" },
		{ value: "9a1d", label: "Beth Anglin", department: "Service Desk" },
		{ value: "b3e7", label: "Charlie Whitherspoon", department: "Field" },
	];
	const q = query.trim().toLowerCase();
	return q === "" ? [] : all.filter((u) => u.label.toLowerCase().includes(q));
}

export default function Example() {
	const [selected, setSelected] = useState<User | null>(null);
	const [options, setOptions] = useState<User[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Typeahead fires `onSearch` on every keystroke — debouncing is the
	// caller's job, as is discarding a stale response.
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const request = useRef(0);

	const onSearch = useCallback((query: string) => {
		clearTimeout(timer.current);
		timer.current = setTimeout(async () => {
			const id = ++request.current;
			setLoading(true);
			setError(null);
			try {
				const results = await searchUsers(query);
				if (id === request.current) setOptions(results);
			} catch (e) {
				if (id === request.current) setError((e as Error).message);
			} finally {
				if (id === request.current) setLoading(false);
			}
		}, 250);
	}, []);

	useEffect(() => () => clearTimeout(timer.current), []);

	return (
		<Field label="Assigned to" htmlFor="assigned-to">
			<Typeahead<User>
				id="assigned-to"
				name="assigned_to"
				valueLabel={selected?.label ?? ""}
				selectedValue={selected?.value}
				options={options}
				loading={loading}
				error={error}
				onSearch={onSearch}
				onSelect={setSelected}
				onClear={() => setSelected(null)}
				renderOption={(user) => (
					<span>
						{user.label} <small>— {user.department}</small>
					</span>
				)}
			/>
		</Field>
	);
}
