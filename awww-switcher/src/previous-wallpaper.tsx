import {
  LocalStorage,
  showToast,
  Toast,
  showHUD,
  getPreferenceValues,
} from "@vicinae/api";
import { getRandomWallpaper, setWallpaper, validateStorage } from "./utils/wallpaper";

export default async function RandomWallpaper() {
  const data: string | undefined = await LocalStorage.getItem('storage');
  const storage = validateStorage(data);
  const preferences = getPreferenceValues()


  try {
    if (!storage.currentWallpaper || !storage.used.includes(storage.currentWallpaper) || storage.used.indexOf(storage.currentWallpaper) === 0) {
      throw Error('No Previous history')
    }
    const previousWallpaper = storage.used[storage.used.indexOf(storage.currentWallpaper) - 1];
    await setWallpaper(previousWallpaper, preferences);
    storage.currentWallpaper = previousWallpaper;
    await LocalStorage.setItem('storage', JSON.stringify(storage));
    await showToast({ title: 'Success', message: `image ${previousWallpaper} have been set as a wallpaper`, style: Toast.Style.Success })
    await showHUD(`<font>Wallpaper Changed</font>`, { clearRootSearch: false })
  } catch (error) {
    showToast({ title: 'Failure', message: `error: ${error}`, style: Toast.Style.Failure })
  }
}
