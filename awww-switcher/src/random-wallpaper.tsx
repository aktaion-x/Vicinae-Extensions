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
		// const history = await getHistory(String(collectionId));
		const { wallpaper, used } = await getRandomWallpaper(storage.paths, storage.used);
		await setWallpaper(wallpaper, preferences);
		console.log(storage);

		storage.used = used;
		storage.currentWallpaper = wallpaper;
		await LocalStorage.setItem('storage', JSON.stringify(storage));
		await showToast({ title: 'Success', message: `image ${wallpaper} have been set as a wallpaper`, style: Toast.Style.Success })
		await showHUD(`<font>Wallpaper Changed</font>`, { clearRootSearch: false })
	} catch (error) {
		showToast({ title: 'Failure', message: `error: ${error}`, style: Toast.Style.Failure })
	}
}
