import {
	Action,
	ActionPanel,
	Color,
	Icon,
	List,
} from "@vicinae/api";
import { readFile } from 'node:fs/promises'
import { useEffect, useState } from "react";


interface ZshHistoryEntry {
	id: number;
	command: string;
	raw: string;
	timestamp?: string;
	duration?: number;
}

export default function SimpleList() {
	const [originalCommands, setOriginalCommands] = useState<ZshHistoryEntry[]>([]);
	const [displayedCommands, setDisplayedCommands] = useState<ZshHistoryEntry[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isShowingDetails, setIsShowingDetails] = useState(false);
	const [extendedCommands, setExtendedCommands] = useState(false);
	const DEFAULT_LIMIT = 200;

	useEffect(() => {
		(async () => {
			const zshHistory = await readFile(`${process.env.HOME}/.zsh_history`, 'utf-8');
			// const zshHistory = await readFile(`/tmp/test_zsh_history`, 'utf-8');
			const data = readZshHistory(zshHistory);
			setOriginalCommands(data.reverse());
		})()
	}, []);

	useEffect(() => {
		setDisplayedCommands(extendedCommands ? originalCommands : originalCommands.slice(0, DEFAULT_LIMIT));
		setIsLoading(false);
	}, [originalCommands, extendedCommands])

	function searchCommands(search: string) {
		setIsLoading(true);
		if (!search.trim()) {
			setDisplayedCommands(extendedCommands ? originalCommands : originalCommands.slice(0, DEFAULT_LIMIT));
		};

		// Escape special regex characters
		const escapedSearch = search.replace(
			/[.*+?^${}()|[\]\\]/g,
			"\\$&"
		);

		const regex = new RegExp(`(${escapedSearch})`, "gi");

		const filteredCommands = originalCommands
			.filter(entry => entry.command.toLowerCase().includes(search.toLowerCase()))
			.map(entry => ({
				...entry,
				command: entry.command.replace(regex, "<b><u>$1</u></b>")
			}));
		setDisplayedCommands(filteredCommands);
		setIsLoading(false);
	}

	return (
		<List
			isShowingDetail={isShowingDetails}
			onSearchTextChange={(value) => searchCommands(value)}
			searchBarPlaceholder="Search commands..."
			navigationTitle={`Search ${displayedCommands.length} entries`}
			isLoading={isLoading}
		>
			<List.Section title="Zsh History">
				{displayedCommands.map((c) => (
					<List.Item
						key={c.id}
						detail={<List.Item.Detail markdown={c.command} />}
						accessories={c.command.includes('\n') ? [
							{ tag: { value: 'Multiline', color: Color.Magenta } },
						] : []}
						title={` ${c.command.split('\n').join('')}`}
						actions={
							<ActionPanel>
								<Action.Paste title="Paste command" content={c.raw} />
								<Action.CopyToClipboard title="Copy to clipboard" content={c.raw} />
								<Action icon={Icon.Markdown} shortcut={{ key: 'e', modifiers: ['ctrl'] }} title={`${isShowingDetails ? 'Hide' : 'Show'} Details`} onAction={() => setIsShowingDetails((self) => !self)} />
								<Action icon={Icon.Terminal} shortcut={{ key: 'a', modifiers: ['ctrl'] }} title={`${extendedCommands ? 'Hide' : 'Show'} Extended commands`} onAction={() => setExtendedCommands((self) => !self)} />
							</ActionPanel>
						}
					/>
				))}
			</List.Section>
		</List>
	);
}

function readZshHistory(content: string) {
	const regex = /^: (\d+):(\d+);/gm;

	const matches = [...content.matchAll(regex)];

	return matches.map((match, index) => {
		const start = match.index! + match[0].length;

		const end =
			index + 1 < matches.length
				? matches[index + 1].index!
				: content.length;

		return {
			id: index,
			timestamp: formatTimestamp(Number(match[1])),
			duration: Number(match[2]),
			command: `${content.slice(start, end).replace(/\n$/, "")}`,
			raw: `${content.slice(start, end).replace(/\n$/, "")}`,
		};
	});
}

function formatTimestamp(timestamp: number): string {
	const date = new Date(timestamp * 1000);
	const pad = (n: number) => String(n).padStart(2, "0");

	return `${pad(date.getHours())}:${pad(date.getMinutes())} · ${pad(date.getDate())}-${pad(date.getMonth() + 1)}`;
}