import {
  Action,
  ActionPanel,
  Grid,
  List,
  LocalStorage,
  showToast,
  Toast,
  useNavigation
} from "@vicinae/api";
import { useEffect, useState } from "react";
import { setWallpaper, getAllWallpapers } from "./utils/wallpaper";
import { join } from "node:path";
import WallpaperForm from "./wallpaper-form";

export default function WallpaperGrid() {
  const [dir, setDir] = useState<string>('')
  const defaultPath = '/home/aktaion/Pictures'
  const { push } = useNavigation();
  const [gridColumns, setGridColumns] = useState('3')
  const [wallpapers, setWallpapers] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    (async () => {
      try {
        const path: string | undefined = await LocalStorage.getItem('wallpapers-path');
        const column: string | undefined = await LocalStorage.getItem('column');
        setDir(path ? path : defaultPath);
        setGridColumns((self) => column ? column : self);
        const data = await getAllWallpapers(path ? path : defaultPath);
        setWallpapers(data);
      } catch (error) {
        console.error(error)
      } finally {
        setIsLoading(false);
      }
    })()
  }, [])
  return (
    <Grid
      columns={Number(gridColumns)}
      searchBarPlaceholder="Search wallpapers..."
      fit={Grid.Fit.Fill}
      aspectRatio="16/9"
      isLoading={isLoading}
      searchBarAccessory={
        <List.Dropdown
          tooltip="Grid"
          value={gridColumns}
          onChange={async (value) => {
            await LocalStorage.setItem('column', value);
            setGridColumns(value);
          }}
        >
          <List.Dropdown.Item title="Grid columns 3" value="3" />
          <List.Dropdown.Item title="Grid columns 4" value="4" />
          <List.Dropdown.Item title="Grid columns 5" value="5" />
          <List.Dropdown.Item title="Grid columns 6" value="6" />
          <List.Dropdown.Item title="Grid columns 7" value="7" />
        </List.Dropdown>
      }
      actions={
        <ActionPanel>
          <Action title="set a new wallpaper path" onAction={() => push(<WallpaperForm />)} />
        </ActionPanel>
      }
    >
      <Grid.Section title={`Directory: ${dir}`}>
        {wallpapers.map(w => {
          const wallaper = join(dir, w);
          return (
            <Grid.Item content={wallaper} key={wallaper} actions={
              <ActionPanel>
                <Action title="set as a wallpaper" onAction={async () => {
                  try {
                    await setWallpaper(wallaper)
                    showToast({ title: 'Success', message: `image ${w} have been set as a wallpaper`, style: Toast.Style.Success })
                  } catch (error) {
                    showToast({ title: 'Failure', message: `error: ${error}`, style: Toast.Style.Failure })
                  }
                }} />
                <Action shortcut={{key:'o', modifiers: ['ctrl']}} title="set a new wallpaper path" onAction={() => push(<WallpaperForm />)} />
              </ActionPanel>
            } />
          )
        })}
      </Grid.Section>
    </Grid>
  );
}

