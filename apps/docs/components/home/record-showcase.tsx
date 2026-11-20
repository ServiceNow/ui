"use client";

import { Badge, type BadgeTone } from "@servicenow/nui-react/Badge";
import { Button } from "@servicenow/nui-react/Button";
import {
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardSubtitle,
	CardTitle,
} from "@servicenow/nui-react/Card";
import { Checkbox } from "@servicenow/nui-react/Checkbox";
import { Field, Input } from "@servicenow/nui-react/Input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@servicenow/nui-react/Select";
import { type FormEvent, useEffect, useState } from "react";

const states: { value: string; label: string; tone: BadgeTone }[] = [
	{ value: "1", label: "New", tone: "neutral" },
	{ value: "2", label: "In progress", tone: "accent" },
	{ value: "3", label: "On hold", tone: "caution" },
	{ value: "6", label: "Resolved", tone: "positive" },
];

/**
 * The home page's live example: an incident record made of the library's
 * own components. Changing the state re-tones the badge, so it reads as a
 * working form rather than a picture of one.
 */
export function RecordShowcase() {
	const [state, setState] = useState("2");
	const [saved, setSaved] = useState(false);
	const current = states.find((s) => s.value === state) ?? states[0];

	useEffect(() => {
		if (!saved) return;
		const timer = setTimeout(() => setSaved(false), 2000);
		return () => clearTimeout(timer);
	}, [saved]);

	function save(event: FormEvent) {
		event.preventDefault();
		setSaved(true);
	}

	return (
		<form
			onSubmit={save}
			onReset={() => setState("2")}
			aria-label="Example incident record"
		>
			<Card raised className="nui-home-record">
				<CardHeader>
					<div>
						<CardTitle>Email isn't syncing on mobile</CardTitle>
						<CardSubtitle>INC0010023</CardSubtitle>
					</div>
					<Badge tone={current.tone} dot>
						{current.label}
					</Badge>
				</CardHeader>
				<CardBody>
					<div className="grid gap-4">
						<Field label="Short description" htmlFor="home-short-description">
							<Input
								id="home-short-description"
								defaultValue="Outlook on iOS stopped syncing after the update"
							/>
						</Field>
						<div className="grid gap-4 sm:grid-cols-2">
							<Field label="State" htmlFor="home-state">
								<Select value={state} onValueChange={setState}>
									<SelectTrigger id="home-state">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{states.map((s) => (
											<SelectItem key={s.value} value={s.value}>
												{s.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</Field>
							<Field label="Priority" htmlFor="home-priority">
								<Select defaultValue="3">
									<SelectTrigger id="home-priority">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="1">1 - Critical</SelectItem>
										<SelectItem value="2">2 - High</SelectItem>
										<SelectItem value="3">3 - Moderate</SelectItem>
										<SelectItem value="4">4 - Low</SelectItem>
									</SelectContent>
								</Select>
							</Field>
						</div>
						<Checkbox label="Notify the caller" defaultChecked />
					</div>
				</CardBody>
				<CardFooter>
					<span role="status" className="nui-home-saved">
						{saved ? "Saved" : ""}
					</span>
					<Button type="reset" variant="secondary">
						Cancel
					</Button>
					<Button type="submit">Save</Button>
				</CardFooter>
			</Card>
		</form>
	);
}
