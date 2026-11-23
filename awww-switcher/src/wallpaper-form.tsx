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
import WallpaperGrid from "./wallpaper-grid";

export default function WallpaperForm() {
  const defaultPath = '/home/aktaion/Pictures'
  const { push } = useNavigation();
  const [dir, setDir] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    (async () => {
      try {
        const path: string | undefined = await LocalStorage.getItem('wallpapers-path');
        setDir(path ? path : defaultPath);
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
          <Action title="Submit" onAction={() => (
            push(<WallpaperGrid />)
          )} />
        </ActionPanel>
      }
    >
      <Form.FilePicker
        canChooseFiles={false}
        allowMultipleSelection={false}
        autoFocus={true}
        canChooseDirectories={true}
        title="Wallpapers Path"
        id="path"
        // defaultValue={[dir]}
        value={[dir]}
        onChange={async (value) => {
          try {
            await LocalStorage.setItem('wallpapers-path', value[0]);
            setDir(value[0]);
            showToast({ title: 'Success', message: `directroy path is valid`, style: Toast.Style.Success })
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