const DEFAULT_LIMIT = 200;

export function readZshHistory(content: string, favoriteCommands: ZshHistoryEntry[]): ZshHistoryEntry[] {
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
      command: raw.split('\\').join(""),
      raw: raw.split('\\').join(""),
      use: (existing?.use ?? 0) + 1,
      favorite: favoriteCommands.some((fav) => fav.command === raw),
      comment: favoriteCommands.find((fav) => fav.command === raw)?.comment
    });
  });

  return [...entries.values()].reverse();
}

export function timeAgo(timestamp: number): string {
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

export function searchCommands(search: string, commands: ZshHistoryEntry[]) {
  console.log('search export function');

  if (!search.trim()) {
    return commands;
  }

  // Split search into individual terms
  const searchTerms = search.trim().toLowerCase().split(/\s+/);

  // Escape special regex characters
  const escapedTerms = searchTerms.map(term =>
    term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );

  // Match any search term for highlighting
  const regex = new RegExp(`(${escapedTerms.join('|')})`, "gi");

  const filteredCommands = commands
    .filter(entry => {
      const command = entry.raw.toLowerCase();
      const comment = entry.comment?.toLowerCase();

      // Every search term must exist in the command
      return searchTerms.every(term => command.includes(term) || comment?.includes(term));
    })
    .map(entry => ({
      ...entry,
      command: entry.command.replace(regex, "<b><u>$1</u></b>")
    }));

  return filteredCommands;
}