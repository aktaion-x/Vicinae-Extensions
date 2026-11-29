import {
	getPreferenceValues,
	LocalStorage,
	showToast,
	Toast,
	launchCommand,
	LaunchType,
	showHUD,
} from "@vicinae/api";
import { getRandomWallpaper, setWallpaper } from "./utils/wallpaper";

export default async function RandomWallpaper() {
	// const dir: string = getPreferenceValues().wallpaperPath;
	const path: string | undefined = await LocalStorage.getItem('path');

	// await LocalStorage.removeItem('history')
	// const allItems = await LocalStorage.allItems();
	// console.log({ allItems });


	if (!path) {
		await launchCommand({ name: "wallpaper-form", type: LaunchType.UserInitiated });
		showToast({ title: 'Success', message: `Choose a Wallpaper Directory`, style: Toast.Style.Failure })
		return;
	} else {
		try {
			const history = await getHistory(path);
			const { wallpaper, items } = await getRandomWallpaper(path, history.items);
			await setWallpaper(wallpaper);
			await setHistory(history, items);
			showToast({ title: 'Success', message: `image ${wallpaper} have been set as a wallpaper`, style: Toast.Style.Success })
			showHUD('<font>Wallpaper Changed</font>', { clearRootSearch: false })
		} catch (error) {
			showToast({ title: 'Failure', message: `error: ${error}`, style: Toast.Style.Failure })
		}
	}
}

async function getHistory(path: string) {
	const json = await LocalStorage.getItem('history');
	if (!json) {
		console.log("no json");

		const data = {
			path,
			items: []
		}
		return data;
	}
	const history = JSON.parse(String(json))
	if (history.path !== path) {
		history.path = path;
		history.items = [];
	}
	return history
}
interface WallpaperHistory {
	path: string;
	items: string[]
}

async function setHistory(history: WallpaperHistory, items: string[]) {
	history.items = items;
	await LocalStorage.setItem('history', JSON.stringify(history));
}