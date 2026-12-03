import {
  Action,
  ActionPanel,
  Form,
  LocalStorage,
  showToast,
  Toast,
  useNavigation
} from "@vicinae/api";
import { useEffect, useState } from "react";
import { validateStorage, createStorage } from "./utils/wallpaper";
import WallpaperGrid from "./wallpaper-grid";

export default function WallpaperForm() {
  const { push } = useNavigation();
  const [storage, setStorage] = useState<WallpaperStorage>();
  const [dirs, setDirs] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    (async () => {
      try {
        const data: string | undefined = await LocalStorage.getItem('storage');
        const storage = validateStorage(data);
        setStorage(storage);
        setDirs(storage.paths)
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    })();

  }, [])

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action title="Submit" onAction={async () => {
            console.log({ submit: storage, dirs });
            await LocalStorage.setItem('storage', JSON.stringify(createStorage(dirs, storage?.columns)))
            push(<WallpaperGrid />)
          }} />
        </ActionPanel>
      }
    >
      <Form.FilePicker
        canChooseFiles={false}
        allowMultipleSelection={true}
        autoFocus={true}
        canChooseDirectories={true}
        title="Wallpapers Path"
        id="path"
        onChange={async (value) => {
          try {
            setDirs(value);
            showToast({ title: 'Success', message: `directories path is valid`, style: Toast.Style.Success })
          } catch (error) {
            showToast({ title: 'Failure', message: `error: ${error}`, style: Toast.Style.Failure })
          }
        }}
      />
    </Form>
  );
}

// async function setWallpaperPath(value: string[]) {
//   try
// }