import * as AlertDialogModule from "../../src/components/AlertDialog";
import type { AnatomyFixture } from "./types";

const {
	AlertDialog,
	AlertDialogAction,
	AlertDialogBody,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} = AlertDialogModule;

export default {
	module: AlertDialogModule,
	render: () => (
		<AlertDialog open>
			<AlertDialogTrigger data-anatomy="AlertDialogTrigger">
				Delete incident
			</AlertDialogTrigger>
			<AlertDialogContent data-anatomy="AlertDialogContent">
				<AlertDialogHeader data-anatomy="AlertDialogHeader">
					<AlertDialogTitle data-anatomy="AlertDialogTitle">
						Delete INC0010023
					</AlertDialogTitle>
					<AlertDialogDescription data-anatomy="AlertDialogDescription">
						This can't be undone.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogBody data-anatomy="AlertDialogBody">
					Work notes
				</AlertDialogBody>
				<AlertDialogFooter data-anatomy="AlertDialogFooter">
					<AlertDialogCancel data-anatomy="AlertDialogCancel">
						Keep it
					</AlertDialogCancel>
					<AlertDialogAction data-anatomy="AlertDialogAction">
						Delete
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	),
} satisfies AnatomyFixture;
