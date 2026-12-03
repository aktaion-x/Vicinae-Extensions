import {
	Action,
	ActionPanel,
	Color,
	Icon,
	List,
	LocalStorage,
	Alert,
	confirmAlert,
	Image,
	showToast
} from "@vicinae/api";
import { readFile } from 'node:fs/promises'
import { useEffect, useState } from "react";
import { readZshHistory, searchCommands, timeAgo } from "./utils";


export default function SimpleList() {
	const [originalCommands, setOriginalCommands] = useState<ZshHistoryEntry[]>([]);
	const [favoriteCommands, setFavoriteCommands] = useState<ZshHistoryEntry[]>([])
	const [displayedCommands, setDisplayedCommands] = useState<ZshHistoryEntry[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isShowingDetails, setIsShowingDetails] = useState(false);
	const [isExtended, setIsExtended] = useState(false);
	const [isShowingTime, setIsShowingTime] = useState(false);
	const [filter, setFilter] = useState<string>("all");
	const [refresh, setRefresh] = useState(false);

	useEffect(() => {

		(async () => {
			const text = await readFile(`${process.env.HOME}/.zsh_history`, 'utf-8');
			const favoriteStorage = await LocalStorage.getItem('favorite');
			const favoriteCommands = favoriteStorage ? JSON.parse(String(favoriteStorage)) : [];
			console.log({ favoriteCommands });

			const zshCommands = readZshHistory(text, favoriteCommands);

			setFavoriteCommands(favoriteCommands);
			setOriginalCommands(zshCommands);
		})()

	}, []);

	useEffect(() => {
		if (filter === 'favorite') {
			setDisplayedCommands(favoriteCommands);
		} else {
			setDisplayedCommands(isExtended ? originalCommands : originalCommands.slice(0, 200));
		}

		setIsLoading(false);

	}, [originalCommands, isExtended, filter, refresh])



	async function favoriteStorage(id: number, modify: boolean) {
		const storage = await LocalStorage.getItem('favorite');
		const favoriteCommands: ZshHistoryEntry[] = storage ? JSON.parse(String(storage)) : [];
		const originalCommand = originalCommands.filter(oc => oc.id === id)[0]

		if (modify) {
			originalCommand.favorite = true;
			favoriteCommands.push(originalCommand)
			await LocalStorage.setItem('favorite', JSON.stringify(favoriteCommands));
			showToast({ title: 'Add', message: 'Command added to favorite' })
		} else {
			originalCommand.favorite = false;
			await LocalStorage.setItem('favorite', JSON.stringify(favoriteCommands.filter(c => c.raw !== originalCommand.raw)));
			showToast({ title: 'Removed', message: 'Command removed from favorite' })
		}
		setRefresh(self => !self)
	}


	return (
		<List
			isShowingDetail={isShowingDetails}
			onSearchTextChange={(value) => {
				setIsLoading(true);
				const commands = searchCommands(value, filter === 'favorite' ? favoriteCommands : originalCommands);
				setDisplayedCommands(commands);
				setIsLoading(false);
			}}
			searchBarPlaceholder="Search commands..."
			navigationTitle={`Search ${displayedCommands.length} entries`}
			searchBarAccessory={
				<List.Dropdown tooltip="Select Category" value={filter} onChange={setFilter}>
					<List.Dropdown.Item title="All" value="all" />
					<List.Dropdown.Item title="Favorite" value="favorite" />
				</List.Dropdown>
			}
			isLoading={isLoading}
		>
			<List.Section title="Zsh History">
				{displayedCommands.map((c) => (
					<List.Item
						key={c.id}
						detail={<List.Item.Detail markdown={`<font face="JetBrainsMono Nerd Font">${c.command}</font>`} />}
						accessories={[
							{ tag: c.command.includes('\n') ? { value: 'Multiline', color: Color.Magenta } : undefined }, { tag: isShowingTime ? { value: c.timestamp, color: Color.Green } : undefined }
						]}
						title={`${c.command.split('\n').join('')}`}
						icon={c.favorite ? { source: Icon.Star, tintColor: Color.Yellow } : undefined}
						subtitle={`${c.use} use(s)`}
						actions={
							<ActionPanel>
								<Action.Paste title="Paste command" content={c.raw} />
								<Action.CopyToClipboard shortcut={{ key: 'c', modifiers: ['ctrl', 'shift'] }} title="Copy to clipboard" content={c.raw} />
								<Action icon={Icon.Star} shortcut={{ key: 'd', modifiers: ['ctrl'] }} title={`${c.favorite ? 'Remove' : 'Add'} favorite`} onAction={async () => favoriteStorage(c.id, !c.favorite)} />
								<Action icon={Icon.Clock} shortcut={{ key: 't', modifiers: ['ctrl'] }} title={`${isShowingTime ? 'Hide' : 'Show'} Time`} onAction={() => setIsShowingTime((self) => !self)} />
								<Action icon={Icon.Markdown} shortcut={{ key: 'e', modifiers: ['ctrl'] }} title={`${isShowingDetails ? 'Hide' : 'Show'} Details`} onAction={() => setIsShowingDetails((self) => !self)} />
								<Action icon={Icon.Terminal} shortcut={{ key: 'f', modifiers: ['ctrl'] }} title={`${isExtended ? 'Hide' : 'Show'} Extended commands`} onAction={() => setIsExtended((self) => !self)} />
								<Action icon={Icon.Trash} shortcut={{ key: 'delete', modifiers: ['ctrl', 'shift'] }} title={`Clear favorite`} style="destructive" onAction={async () => {
									const confirmed = await confirmAlert({
										title: "Delete?",
										message: "This cannot be undone.",
										primaryAction: {
											title: "Delete",
											style: Alert.ActionStyle.Destructive,
										},
									});
									if (confirmed) {
										// await LocalStorage.removeItem('favorite');
										setRefresh(self => !self)
									}
								}} />
							</ActionPanel>
						}
					/>
				))}
			</List.Section>
		</List>
	);
}

