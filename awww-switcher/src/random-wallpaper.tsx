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

export default async function SimpleList() {
	const dir: string = getPreferenceValues().wallpaperPath;
	const path: string | undefined = await LocalStorage.getItem('wallpapers-path');
	if (!path) {
		await launchCommand({ name: "wallpaper-form", type: LaunchType.UserInitiated });
		showToast({ title: 'Success', message: `Choose a Wallpaper Directory`, style: Toast.Style.Failure })
		return;
	}

	try {
		const wallpaper = await getRandomWallpaper(path ? path : dir);
		await setWallpaper(wallpaper);
		showToast({ title: 'Success', message: `image ${wallpaper} have been set as a wallpaper`, style: Toast.Style.Success })
		showHUD('<font>Wallpaper Changed</font>', { clearRootSearch: false })
	} catch (error) {
		showToast({ title: 'Failure', message: `error: ${error}`, style: Toast.Style.Failure })
	}
}

