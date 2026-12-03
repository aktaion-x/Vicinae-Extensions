import { List, Icon, Action, ActionPanel, Color, useNavigation, getPreferenceValues, showToast, Toast, trash, Alert, confirmAlert } from "@vicinae/api";
import { useEffect, useState } from "react";
import ViewNote from "./view-note";
import EditNote from "./edit-note";
import { readNotes } from "./write-note";


export default function ListNotes() {
  const { notesDirectory, checkOnDelete } = getPreferenceValues<Preferences>();
  const [notes, setNotes] = useState<Note[]>();
  const [isLoading, setIsLoading] = useState(true)
  const [isShowingDetail, setIsShowingDetail] = useState(true);
  const [current, setCurrent] = useState('');
  const [refresh, setRefresh] = useState(false);
  const { push } = useNavigation();

  useEffect(() => {
    (async () => {
      try {
        const data = await readNotes(notesDirectory);
        setNotes(data);
      } catch (error) {
        showToast({ title: 'Error', message: String(error), style: Toast.Style.Failure })
      } finally {
        setIsLoading(false);
      }
    })()
  }, [refresh])

  return (
    <List
      isShowingDetail={isShowingDetail}
      isLoading={isLoading}
      navigationTitle={`${notes?.length} Note: ${current}`}
      onSelectionChange={(title) => setCurrent(title)}
    >
      {notes && notes.map((note) => (
        <List.Item
          key={note.path}
          id={note.title}
          title={note.title}
          keywords={[note.content]}
          detail={
            <List.Item.Detail
              markdown={`<font size="4" face="Bitter"><i>${note.content}</i></font>`}
            />
          }
          actions={
            <ActionPanel>
              <Action icon={Icon.AppWindowGrid3x3} title="View" onAction={() => (push(<ViewNote path={note.path} />))} />
              <Action shortcut={{ modifiers: ['ctrl'], key: 'return' }} icon={{ source: Icon.Text }} title="Edit" onAction={() => (push(<EditNote path={note.path} />))} />
              <Action.CopyToClipboard shortcut={{ modifiers: ['ctrl', 'shift'], key: 'c' }} content={note.content} />
              <Action shortcut={{ modifiers: ['ctrl'], key: 'e' }} icon={Icon.ArrowRight} title="Toggle detail" onAction={() => setIsShowingDetail(!isShowingDetail)} />
              <Action.Open shortcut={{ modifiers: ['ctrl', 'shift'], key: 'return' }} icon={Icon.BlankDocument} title="Text editor" target={note.path} />
              <Action.OpenWith shortcut={{ modifiers: ['ctrl'], key: 'o' }} icon={Icon.NewDocument} title="Open with" path={note.path} />
              <Action.ShowInFinder shortcut={{ modifiers: ['ctrl', 'shift', 'alt'], key: 'return' }} icon={Icon.Folder} path={note.path} />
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
                      await trash(note.path);
                      setRefresh(self => !self)
                    }
                  } else {
                    await trash(note.path);
                    setRefresh(self => !self)

                  }
                } catch (error) {
                  showToast({ title: 'Error', message: String(error), style: Toast.Style.Failure })
                }
              }} />

            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}

