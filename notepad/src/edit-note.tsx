import { Action, ActionPanel, useNavigation, Form, showToast, Toast, launchCommand, LaunchType } from "@vicinae/api";
import ListNotes from "./list-notes";
import { useEffect, useState } from "react";
import { readNote, writeNote } from "./write-note";

export default function EditNote({ path }: { path: string }) {

	const { pop } = useNavigation();
	const [isLoading, setIsLoading] = useState(true)
	const [note, setNote] = useState<Note>();

	useEffect(() => {
		(async () => {
			try {
				const content = await readNote(path);
				setNote(content)
			} catch (error) {
				showToast({ title: 'Error', message: String(error), style: Toast.Style.Failure })
			} finally {
				setIsLoading(false);
			}
		})()
	}, [])



	const submitHandler = async ({ note }: any) => {
		try {
			if (!note) {
				await showToast({ title: 'Note is empty', style: Toast.Style.Failure })
				return;
			}
			await writeNote(note, path);
			await showToast({ title: 'Note is saved', style: Toast.Style.Success })
			await launchCommand({ name: 'list-notes', type: LaunchType.UserInitiated })
			// pop()
		} catch (error) {
			console.error('error:', error)
		}
		console.log('form has been submited');
	}


	return (
		<Form
			isLoading={isLoading}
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
				defaultValue={note?.content}
				placeholder="Write your note in Markdown..."
			/>
		</Form>
	);
}