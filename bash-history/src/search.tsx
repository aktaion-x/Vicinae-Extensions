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
	use: number;
}

export default function SimpleList() {
	const [originalCommands, setOriginalCommands] = useState<ZshHistoryEntry[]>([]);
	const [displayedCommands, setDisplayedCommands] = useState<ZshHistoryEntry[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isShowingDetails, setIsShowingDetails] = useState(false);
	const [extendedCommands, setExtendedCommands] = useState(false);
	const [isShowingTime, setIsShowingTime] = useState(false);
	const DEFAULT_LIMIT = 200;

	useEffect(() => {
		(async () => {
			const zshHistory = await readFile(`${process.env.HOME}/.zsh_history`, 'utf-8');
			// const zshHistory = await readFile(`/tmp/test_zsh_history`, 'utf-8');
			const data = readZshHistory(zshHistory);
			setOriginalCommands(data);
		})()
	}, []);

	useEffect(() => {
		setDisplayedCommands(extendedCommands ? originalCommands : originalCommands.slice(0, DEFAULT_LIMIT));
		setIsLoading(false);
	}, [originalCommands, extendedCommands])

	function searchCommands(search: string) {
		setIsLoading(true);

		if (!search.trim()) {
			setDisplayedCommands(
				extendedCommands
					? originalCommands
					: originalCommands.slice(0, DEFAULT_LIMIT)
			);
			setIsLoading(false);
			return;
		}

		if (search.startsWith(':')) {
			console.log('multiline');
		}

		// Split search into individual terms
		const searchTerms = search.trim().toLowerCase().split(/\s+/);

		// Escape special regex characters
		const escapedTerms = searchTerms.map(term =>
			term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
		);

		// Match any search term for highlighting
		const regex = new RegExp(`(${escapedTerms.join('|')})`, "gi");

		const filteredCommands = originalCommands
			.filter(entry => {
				const command = entry.command.toLowerCase();

				// Every search term must exist in the command
				return searchTerms.every(term => command.includes(term));
			})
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
						detail={<List.Item.Detail markdown={`<font face="JetBrainsMono Nerd Font">${c.command}</font>`} />}
						accessories={[
							{ tag: c.command.includes('\n') ? { value: 'Multiline', color: Color.Magenta } : undefined }, { tag: isShowingTime ? { value: c.timestamp, color: Color.Green } : undefined }
						]}
						title={`${c.command.split('\n').join('')}`}
						subtitle={`${c.use} use(s)`}
						actions={
							<ActionPanel>
								<Action.Paste title="Paste command" content={c.raw} />
								<Action.CopyToClipboard shortcut={{ key: 'c', modifiers: ['ctrl', 'shift'] }} title="Copy to clipboard" content={c.raw} />
								<Action icon={Icon.Clock} shortcut={{ key: 't', modifiers: ['ctrl'] }} title={`${isShowingTime ? 'Hide' : 'Show'} Time`} onAction={() => setIsShowingTime((self) => !self)} />
								<Action icon={Icon.Markdown} shortcut={{ key: 'e', modifiers: ['ctrl'] }} title={`${isShowingDetails ? 'Hide' : 'Show'} Details`} onAction={() => setIsShowingDetails((self) => !self)} />
								<Action icon={Icon.Terminal} shortcut={{ key: 'f', modifiers: ['ctrl'] }} title={`${extendedCommands ? 'Hide' : 'Show'} Extended commands`} onAction={() => setExtendedCommands((self) => !self)} />
							</ActionPanel>
						}
					/>
				))}
			</List.Section>
		</List>
	);
}

function readZshHistory(content: string): ZshHistoryEntry[] {
	const regex = /^: (\d+):(\d+);/gm;
	const matches = [...content.matchAll(regex)];

	const entries = new Map<string, ZshHistoryEntry>();

	matches.forEach((match, index) => {
		const start = match.index! + match[0].length;
		const end =
			index + 1 < matches.length
				? matches[index + 1].index!
				: content.length;

		const raw = content.slice(start, end).replace(/\n$/, "");

		const existing = entries.get(raw);

		entries.set(raw, {
			id: existing?.id ?? index,
			timestamp: timeAgo(Number(match[1])),
			duration: Number(match[2]),
			command: raw,
			raw,
			use: (existing?.use ?? 0) + 1,
		});
	});

	return [...entries.values()].reverse();
}

function formatTimestamp(timestamp: number): string {
	console.log(timestamp);

	return timestamp.toString();
	const date = new Date(timestamp * 1000);
	const pad = (n: number) => String(n).padStart(2, "0");

	// return `${pad(date.getHours())}:${pad(date.getMinutes())} · ${pad(date.getDate())}-${pad(date.getMonth() + 1)}`;
}

function timeAgo(timestamp: number): string {
	const seconds = Math.floor(Date.now() / 1000 - timestamp);

	if (seconds < 60) {
		return "just now";
	}

	const intervals: [number, string][] = [
		[31536000, "y"],
		[2592000, "mo"],
		[604800, "w"],
		[86400, "d"],
		[3600, "h"],
		[60, "m"],
		[1, "s"]
	];

	for (const [interval, label] of intervals) {
		const count = Math.floor(seconds / interval);

		if (count >= 1) {
			return `${count}${label}${count > 1 ? "" : ""} ago`;
		}
	}

	return "just now";
}

console.log(timeAgo(1795666827));