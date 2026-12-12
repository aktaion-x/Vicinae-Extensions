import {
	Action,
	ActionPanel,
	Color,
	Icon,
	List,
	LocalStorage,
	Alert,
	confirmAlert,
	showToast,
	useNavigation,
	showHUD
} from "@vicinae/api";
import { readFile } from 'node:fs/promises'
import { useEffect, useState } from "react";
import { readZshHistory, searchCommands, timeAgo } from "./utils";
import AddComment from "./add-comment";


export default function Search() {
	const [originalCommands, setOriginalCommands] = useState<ZshHistoryEntry[]>([]);
	const [favoriteCommands, setFavoriteCommands] = useState<ZshHistoryEntry[]>([])
	const [displayedCommands, setDisplayedCommands] = useState<ZshHistoryEntry[]>([]);
	const [search, setSearch] = useState<string>("");
	const [isLoading, setIsLoading] = useState(true);
	const [isShowingDetails, setIsShowingDetails] = useState(false);
	const [isExtended, setIsExtended] = useState(false);
	const [isShowingTime, setIsShowingTime] = useState(false);
	const [filter, setFilter] = useState<string>("all");
	const [refresh, setRefresh] = useState(false);
	const { push } = useNavigation()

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
		// searchCommands(search, displayedCommands);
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

		// setRefresh(self => !self)
	}


	return (
		<List
			isShowingDetail={isShowingDetails}
			onSearchTextChange={(value) => {
				setIsLoading(true);
				const commands = searchCommands(value, filter === 'favorite' ? favoriteCommands : originalCommands);
				setDisplayedCommands(commands);
				setSearch(value);
				setIsLoading(false);
			}}
			searchBarPlaceholder="Search commands..."
			searchText={search}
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
						detail={
							<List.Item.Detail
								markdown={makeMD(c.raw, c.comment)}
								metadata={
									<List.Item.Detail.Metadata>
										<List.Item.Detail.Metadata.Label
											title="Last use"
											text={`${c.timestamp} used`}
										/>
										<List.Item.Detail.Metadata.Label
											title="Used"
											text={`${c.use} use(s)`}
										/>
										<List.Item.Detail.Metadata.Label
											title="Execution duration"
											text={`${c.duration} duration`}
										/>
									</List.Item.Detail.Metadata>
								}
							/>
						}
						accessories={[
							{ tag: c.command.includes('\n') && !isShowingDetails ? { value: 'Multiline', color: Color.Magenta } : undefined },
							{ tag: isShowingTime && !isShowingDetails ? { value: c.timestamp, color: Color.Green } : undefined },
							{ tag: c.favorite ? { value: 'Favorite', color: Color.Yellow } : undefined }
						].filter((item) => item.tag !== undefined)}
						title={`${c.command.split('\n').join('')}`}
						subtitle={!isShowingDetails ? `${c.use} use(s)` : undefined}
						icon={!isShowingDetails ? Icon.Terminal : undefined}
						actions={
							<ActionPanel>
								<Action.Paste title="Paste command" content={c.raw} />
								<Action.CopyToClipboard shortcut={{ key: 'c', modifiers: ['ctrl', 'shift'] }} title="Copy to clipboard" content={c.raw} onCopy={async () => showHUD('Command copied to clipboard')} />
								<Action icon={{ source: Icon.Star, tintColor: !c.favorite ? Color.Yellow : undefined }} shortcut={{ key: 'd', modifiers: ['ctrl'] }} title={`${c.favorite ? 'Remove' : 'Add'} favorite`} onAction={async () => favoriteStorage(c.id, !c.favorite)} />
								{c.favorite && <Action icon={Icon.Stars} shortcut={{ key: 'd', modifiers: ['ctrl', 'shift'] }} title={`Add comment`} onAction={() => (push(<AddComment command={c} />))} />}
								<Action icon={Icon.Clock} shortcut={{ key: 't', modifiers: ['ctrl'] }} title={`${isShowingTime ? 'Hide' : 'Show'} Time`} onAction={() => setIsShowingTime((self) => !self)} />
								<Action icon={Icon.ArrowRightCircleFilled} shortcut={{ key: 'tab', modifiers: ['ctrl'] }} title={`Auto complete`} onAction={() => setSearch(c.raw + ' ')} />
								<Action icon={Icon.Markdown} shortcut={{ key: 'e', modifiers: ['ctrl'] }} title={`${isShowingDetails ? 'Hide' : 'Show'} Details`} onAction={() => setIsShowingDetails((self) => !self)} />
								<Action icon={Icon.ArrowRightCircleFilled} shortcut={{ key: 'f', modifiers: ['ctrl'] }} title={`${isExtended ? 'Hide' : 'Show'} Extended commands`} onAction={() => setIsExtended((self) => !self)} />
								<Action icon={Icon.RotateClockwise} shortcut={{ key: 'r', modifiers: ['ctrl'] }} title={`Refresh list`} onAction={() => setRefresh((self) => !self)} />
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


function makeMD(command: string, comment?: string) {
	const md = `\`\`\`\n${command}\n\`\`\``
	return `<font face="JetBrainsMono Nerd Font" color="#ddd">${comment ? '// ' + comment : ''}</font> \n` + md;
}