import {
	DescriptionList,
	DescriptionListItem,
} from "@servicenow/ui-react/DescriptionList";

export default function Example() {
	return (
		<DescriptionList>
			<DescriptionListItem label="Floor">2</DescriptionListItem>
			<DescriptionListItem label="Zone">North</DescriptionListItem>
			<DescriptionListItem label="Features">
				Monitor, standing desk
			</DescriptionListItem>
			<DescriptionListItem label="Booked by" />
		</DescriptionList>
	);
}
