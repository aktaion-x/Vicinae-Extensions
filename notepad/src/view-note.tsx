import { Action, useNavigation, ActionPanel, Detail, Color, Icon, showToast, Toast, Alert, confirmAlert, trash, getPreferenceValues } from "@vicinae/api";
import { useEffect, useState } from "react";
import EditNote from "./edit-note";
import { readNote } from "./write-note";
import ListNotes from "./list-notes";


export default function ViewNote({ path }: { path: string }) {
	const { checkOnDelete } = getPreferenceValues<Preferences>();
	const [note, setNote] = useState<Note>();
	const { push } = useNavigation()

	useEffect(() => {
		(async () => {
			try {
				const content = await readNote(path);
				setNote(content)
			} catch (error) {
				showToast({ title: 'Error', message: String(error), style: Toast.Style.Failure })
			}
		})()
	}, [])


	return (
		<Detail
			navigationTitle={note?.path}
			markdown={
				note?.content === null
					? "## Loading…\n\nPlease wait."
					: `<font size="5" face="Bitter"><i>${note?.content}</i></font>`
			}
			actions={
				<ActionPanel>
					<Action icon={{ source: Icon.EditShape }} title="Edit" onAction={() => (push(<EditNote path={path} />))} />
					<Action shortcut={{ modifiers: ['ctrl'], key: 'delete' }} icon={{ source: Icon.DeleteDocument, tintColor: Color.Red }} style={Action.Style.Destructive} title="Delete Note" onAction={async () => {
						try {
							if (checkOnDelete) {
								const confirmed = await confirmAlert({
									title: "Delete?",
									message: "This cannot be undone.",
									primaryAction: {
										title: "Delete",
										style: Alert.ActionStyle.Destructive,
									},
								});
								if (confirmed) {
									await trash(path);
									push(<ListNotes />)
								}
							} else {
								await trash(path);
								push(<ListNotes />)

							}
						} catch (error) {
							showToast({ title: 'Error', message: String(error), style: Toast.Style.Failure })
						}
					}} />
				</ActionPanel>
			}
		/>
	);
}
