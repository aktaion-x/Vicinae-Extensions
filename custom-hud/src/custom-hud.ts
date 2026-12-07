import { LaunchProps, Arguments, showHUD, PopToRootType } from "@vicinae/api";

export default async function Command(
	props: LaunchProps<{ arguments: Arguments }>
) {
	const spaces = '​ '.repeat(6)
	const { query } = props.arguments
	try {
		if (!query) {
			throw Error('Message is empty')
		}
		await showHUD(`<font>${spaces}${query}${spaces}</font>`, { clearRootSearch: false, popToRootType: PopToRootType.Suspended });
	} catch (error) {
		await showHUD(`<font color="#dc143c">${spaces}${error}${spaces}</font>`);
	}
}
