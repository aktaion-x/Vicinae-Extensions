import {
  Action,
  ActionPanel,
  getPreferenceValues,
  Grid,
  List,
  LocalStorage,
  showToast,
  Toast,
  useNavigation
} from "@vicinae/api";
import { useEffect, useState } from "react";
import { setWallpaper, getAllWallpapers, validateStorage } from "./utils/wallpaper";
import WallpaperForm from "./wallpaper-form";

export default function WallpaperGrid() {
  const [dirs, setDirs] = useState<string[]>()
  const preferences = getPreferenceValues()
  const { push } = useNavigation();
  const [gridColumns, setGridColumns] = useState('3')
  const [wallpapers, setWallpapers] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    (async () => {
      try {
        const data: string | undefined = await LocalStorage.getItem('storage');
        const storage = validateStorage(data);
        setDirs(storage.paths);
        setGridColumns(String(storage.columns));
        const wallpaper = await getAllWallpapers(storage.paths);
        setWallpapers(wallpaper);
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
      // searchBarAccessory={
      //   <List.Dropdown
      //     tooltip="Grid"
      //     value={gridColumns}
      //     onChange={async (value) => {
      //       const data: string | undefined = await LocalStorage.getItem('storage');
      //       const storage = validateStorage(data);
      //       storage.columns = Number(value)
      //       await LocalStorage.setItem('storage', JSON.stringify(storage));
      //       setGridColumns(value);
      //     }}
      //   >
      //     <List.Dropdown.Item title="Grid columns 3" value="3" />
      //     <List.Dropdown.Item title="Grid columns 4" value="4" />
      //     <List.Dropdown.Item title="Grid columns 5" value="5" />
      //     <List.Dropdown.Item title="Grid columns 6" value="6" />
      //     <List.Dropdown.Item title="Grid columns 7" value="7" />
      //   </List.Dropdown>
      // }
      actions={
        <ActionPanel>
          <Action title="set a new wallpaper path" onAction={() => push(<WallpaperForm />)} />
        </ActionPanel>
      }
    >
      <Grid.Section title={`Directory: ${dirs}`}>
        {wallpapers.map(wallpaper => {
          return (
            <Grid.Item content={wallpaper} key={wallpaper} actions={
              <ActionPanel>
                <Action title="set as a wallpaper" onAction={async () => {
                  try {
                    await setWallpaper(wallpaper, preferences)
                    showToast({ title: 'Success', message: `image ${wallpaper} have been set as a wallpaper`, style: Toast.Style.Success })
                  } catch (error) {
                    showToast({ title: 'Failure', message: `error: ${error}`, style: Toast.Style.Failure })
                  }
                }} />
                <Action shortcut={{ key: 'o', modifiers: ['ctrl'] }} title="set a new wallpaper path" onAction={() => push(<WallpaperForm />)} />
                <Action shortcut={{ key: '+', modifiers: ['ctrl'] }} title="Zoom in grid columns" onAction={async () => {
                  const currentColumns = Number(gridColumns) - 1 !== 0 ? Number(gridColumns) - 1 : Number(gridColumns);
                  if (currentColumns !== Number(gridColumns)) {
                    const data: string | undefined = await LocalStorage.getItem('storage');
                    const storage = validateStorage(data);
                    storage.columns = Number(currentColumns)
                    await LocalStorage.setItem('storage', JSON.stringify(storage));
                    setGridColumns(String(currentColumns));
                  }
                }} />
                <Action shortcut={{ key: '-', modifiers: ['ctrl'] }} title="Zoom out grid columns" onAction={async () => {
                  const currentColumns = Number(gridColumns) + 1 !== 11 ? Number(gridColumns) + 1 : Number(gridColumns);
                  if (currentColumns !== Number(gridColumns)) {
                    const data: string | undefined = await LocalStorage.getItem('storage');
                    const storage = validateStorage(data);
                    storage.columns = Number(currentColumns)
                    await LocalStorage.setItem('storage', JSON.stringify(storage));
                    setGridColumns(String(currentColumns));
                  }
                }} />
              </ActionPanel>
            } />
          )
        })}
      </Grid.Section>
    </Grid>
  );
}

