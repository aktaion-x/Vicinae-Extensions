import {
  Action,
  ActionPanel,
  Color,
  getPreferenceValues,
  Grid,
  Icon,
  Image,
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
  const [dirs, setDirs] = useState<string>()
  const preferences = getPreferenceValues()
  const [gridColumns, setGridColumns] = useState('3')
  const [wallpapers, setWallpapers] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('')
  const [favorites, setFavorites] = useState<string[]>([])
  const [refresh, setRefresh] = useState(false)
  const [currentWallpaper, setCurrentWallpaper] = useState('');
  const { push } = useNavigation();

  useEffect(() => {
    (async () => {
      try {
        const data: string | undefined = await LocalStorage.getItem('storage');
        const storage = validateStorage(data);
        setFilter(storage.filter)
        setDirs(storage.filter === 'favorite' ? 'Favorites' : storage.paths.join(' & '));
        setFavorites(storage.favorites);
        setGridColumns(String(storage.columns));
        setCurrentWallpaper(storage.currentWallpaper)
        const wallpaper = storage.filter === 'all' ? await getAllWallpapers(storage.paths) : storage.favorites;
        setWallpapers(wallpaper);
      } catch (error) {
        showToast({ title: 'Failure', message: `error: ${error}`, style: Toast.Style.Failure })
        console.error(error)
      } finally {
        setIsLoading(false);
      }
    })()
  }, [refresh])
  return (
    <Grid
      columns={Number(gridColumns)}
      searchBarPlaceholder="Search wallpapers..."
      fit={Grid.Fit.Fill}
      aspectRatio="16/9"
      isLoading={isLoading}
      searchBarAccessory={
        <List.Dropdown
          tooltip="Filter"
          value={filter}
          onChange={async (value) => {
            const data: string | undefined = await LocalStorage.getItem('storage');
            const storage = validateStorage(data);
            storage.filter = value;
            await LocalStorage.setItem('storage', JSON.stringify(storage));
            setFilter(value);
            setRefresh(val => !val);
          }}
        >
          <List.Dropdown.Item title="All" value="all" />
          <List.Dropdown.Item title="Favorites" value="favorites" />
        </List.Dropdown>
      }
      actions={
        <ActionPanel>
          <Action title="set a new wallpaper path" onAction={() => push(<WallpaperForm />)} />
        </ActionPanel>
      }
    >
      <Grid.Section title={`Directory: ${dirs}`}>
        {wallpapers.map((wallpaper, i) => {
          const isFavorite = favorites.includes(wallpaper);

          return (
            <Grid.Item
              content={{ value: wallpaper }}
              subtitle={isFavorite ? `<font color="#FFFF00">Image - ${String(i + 1)}</font>` : `<font color="#aaa">Image - ${String(i + 1)}</font>`} key={wallpaper} actions={
                <ActionPanel>
                  <Action title="set as a wallpaper" onAction={async () => {
                    try {
                      await setWallpaper(wallpaper, preferences)
                      showToast({ title: 'Success', message: `image ${wallpaper} have been set as a wallpaper`, style: Toast.Style.Success })
                    } catch (error) {
                      showToast({ title: 'Failure', message: `error: ${error}`, style: Toast.Style.Failure })
                    }
                  }} />
                  <Action shortcut={{ key: 'o', modifiers: ['ctrl'] }} title="Set a new wallpaper path" onAction={() => push(<WallpaperForm />)} />
                  <Action shortcut={{ key: 'd', modifiers: ['ctrl'] }} title={`${!isFavorite ? 'Add to' : 'Remove from'} favorites`} onAction={async () => {
                    try {
                      const data: string | undefined = await LocalStorage.getItem('storage');
                      const storage = validateStorage(data);
                      const index = storage.favorites.indexOf(wallpaper);
                      if (index !== -1) {
                        storage.favorites.splice(index, 1);
                      } else {
                        storage.favorites.push(wallpaper);
                      }
                      await LocalStorage.setItem('storage', JSON.stringify(storage));
                      setRefresh(val => !val);
                      showToast({ title: 'Success', message: `Image was ${!isFavorite ? 'added to' : 'removed from'} favorites`, style: Toast.Style.Success })
                    } catch (error) {
                      showToast({ title: 'Failure', message: `error: ${error}`, style: Toast.Style.Failure })
                    }
                  }} />
                  <Action shortcut={{ key: 'w', modifiers: ['ctrl'] }} title={`Add current wallpaper to favorites`} onAction={async () => {
                    try {
                      const data: string | undefined = await LocalStorage.getItem('storage');
                      const storage = validateStorage(data);
                      const wallpaper = storage.currentWallpaper;
                      const index = storage.favorites.indexOf(wallpaper);
                      if (index !== -1) {
                        storage.favorites.splice(index, 1);
                      } else {
                        storage.favorites.push(wallpaper);
                      }
                      await LocalStorage.setItem('storage', JSON.stringify(storage));
                      setRefresh(val => !val);
                      showToast({ title: 'Success', message: `Image was ${!isFavorite ? 'added to' : 'removed from'} favorites`, style: Toast.Style.Success })
                    } catch (error) {
                      showToast({ title: 'Failure', message: `error: ${error}`, style: Toast.Style.Failure })
                    }
                  }} />
                  <Action.CopyToClipboard shortcut={{ key: 'c', modifiers: ['ctrl'] }} title="Copy image path" content={wallpaper} />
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

