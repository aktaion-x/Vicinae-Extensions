import { Action, ActionPanel, useNavigation, Form, showToast, Toast, launchCommand, LaunchType, LocalStorage } from "@vicinae/api";
import Search from "./search";

export default function AddComment({ command }: { command: ZshHistoryEntry }) {
  const { push } = useNavigation();

  console.log({ command });


  const submitHandler = async ({ comment }: any) => {
    try {
      if (!comment) {
        await showToast({ title: 'Note is empty', style: Toast.Style.Failure })
        return;
      }
      // await writeNote(note, path);
      const storage = await LocalStorage.getItem('favorite');
      const favoriteCommands: ZshHistoryEntry[] = storage ? JSON.parse(String(storage)) : [];
      favoriteCommands.forEach(c => {
        if (c.id === command.id) {
          c.comment = comment;
        }
      })
      await LocalStorage.setItem('favorite', JSON.stringify(favoriteCommands));
      showToast({ title: 'Success', message: 'Comment was added' })
      await launchCommand({ name: 'search', type: LaunchType.UserInitiated })
      push(<Search />)
    } catch (error) {
      console.error('error:', error)
    }
    console.log('form has been submited');
  }


  return (
    <Form
      navigationTitle="Add comment"
      enableDrafts
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Add comment" onSubmit={submitHandler} />
        </ActionPanel>
      }
    >
      <Form.TextArea
        id="comment"
        title="Comment"
        defaultValue={command.comment}
        value={command.comment}
        placeholder="Write your comment in Markdown..."
      />
    </Form>
  );
}