import { getSelectedText, showHUD } from "@vicinae/api";
import { writeNote } from "./write-note";



export default async function QuickNote() {
	try {
		const selectedText = await getSelectedText();
		if (!selectedText) {
			return;
		}
		await writeNote(selectedText);
		showHUD('Note have been taken')
	} catch (error) {
		console.error(error)
	}
}