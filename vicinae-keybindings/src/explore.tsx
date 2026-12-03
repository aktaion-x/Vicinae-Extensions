import {
	Action,
	ActionPanel,
	Color,
	Icon,
	Image,
	List,
	showToast,
	Toast,
	OAuth

} from "@vicinae/api";

export default function SimpleList() {
	return (
		<List searchBarPlaceholder="Search keybindings, extensions...">
			<List.Item title="User" icon={{ source: Icon.AddPerson, tintColor: Color.Red }} />
		</List>
	);
}
