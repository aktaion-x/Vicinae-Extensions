import { Action, ActionPanel, useNavigation, Form, showToast, Toast, launchCommand, LaunchType } from "@vicinae/api";
import { writeNote } from "./write-note";

export default function CreateNote() {
	const { push } = useNavigation();
	const submitHandler = async ({ note }: any) => {
		try {
			if (!note) {
				await showToast({ title: 'Note is empty', style: Toast.Style.Failure })
				return;
			}
			await writeNote(note);
			await showToast({ title: 'Note have been created', style: Toast.Style.Success })
			await launchCommand({ name: 'list-notes', type: LaunchType.UserInitiated })
		} catch (error) {
			showToast({ title: 'Error', message: String(error), style: Toast.Style.Failure })
		}
	}
	return (
		<Form
			navigationTitle="Add note"
			enableDrafts
			actions={
				<ActionPanel>
					<Action.SubmitForm title="Add note" onSubmit={submitHandler} />
				</ActionPanel>
			}
		>
			<Form.TextArea
				id="note"
				title="Note"
				placeholder="Write your note in Markdown..."
			/>
		</Form>
	);
}