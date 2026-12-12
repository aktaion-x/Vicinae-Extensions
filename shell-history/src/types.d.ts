interface ZshHistoryEntry {
	id: number;
	command: string;
	raw: string;
	timestamp?: string;
	duration?: number;
	use: number;
	favorite: boolean;
	comment?: string;
}
