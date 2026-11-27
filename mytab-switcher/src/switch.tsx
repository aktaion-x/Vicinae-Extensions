import {
	List,
	BrowserExtension,
	WindowManagement,
	Icon,
	ActionPanel,
	Action,
	closeMainWindow,
	popToRoot,

} from "@vicinae/api";
import { useEffect, useState } from "react";

type BrowserTab = {
	id: number;
	title?: string | undefined;
	url: string;
	active: boolean;
	browserId: string;
	lastAccessed: number;
	pinned: boolean;
	audible: boolean;
	img: string | null;
	focus: Function;
}

export default function SimpleList() {
	const [tabs, setTabs] = useState<BrowserTab[]>([]);
	const [search, setSearch] = useState('');
	const [searchText, setSearchText] = useState('')
	const [activate, setActivate] = useState<number>()
	useEffect(() => {
		(async () => {
			const data = await BrowserExtension.getTabs();
			// const windows = await WindowManagement.getWindows();
			console.log(data.map(d => d.url));


			setTabs(data.map((d) => {
				return {
					active: d.active,
					audible: d.audible,
					browserId: d.browserId,
					id: d.id,
					lastAccessed: d.lastAccessed,
					pinned: d.pinned,
					url: d.url,
					title: d.title,
					img: getDomain(d.url),
					focus: d.focus
				}
			}));
		})()

	}, [])
	const readText = (value: string) => {
		// console.log(value);
		if (value[value.length - 1] === ' ') {
			console.log(tabs[value.length].id);
			setActivate(tabs[value.length - 1].id);

			return
		}
		setSearchText('');
		// return value
	}
	// const activateTab = async (id: number) => {
	// const data = await BrowserExtension.getTabs;
	const focusTab = (tab: BrowserTab) => {
		tab.focus();
	}
	return (
		<List
			searchBarPlaceholder=""
			filtering={true}
			onSearchTextChange={readText}
			searchText={searchText}
		>
			{tabs.map(((tab, i) => (
				<List.Item key={tab.id}
					keywords={[`${getTick(i)}`]}
					title={`<img width="24" height="24" src="https://icons.duckduckgo.com/ip3/${tab.img?.includes('newtab') ? 'pornhub.com' : tab.img}.ico" /> ${tab.title || tab.url}`}
					actions={
						<ActionPanel>
							{activate === tab.id ? <Action title="goto" onAction={() => focusTab(tab)} /> : undefined}
						</ActionPanel>
					}
				/>
			)))}
		</List>
	);
}
function getTick(index: number) {
	const result = "`".repeat(index);
	return result
}
function getDomain(url: string): string | null {
	try {
		return new URL(url).hostname;
	} catch {
		return null;
	}
}