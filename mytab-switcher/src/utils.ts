
import { readdir, readFile, readlink } from "node:fs/promises";

interface BrowserProcess {
  pid: number;
  parentPid: number;
  executable: string;
  command: string;
}

export async function getBrowserProcesses(): Promise<BrowserProcess[]> {
  const entries = await readdir("/proc");
  const results: BrowserProcess[] = [];

  for (const entry of entries) {
    if (!/^\d+$/.test(entry)) continue;

    const pid = Number(entry);

    try {
      const command = await readFile(
        `/proc/${pid}/cmdline`,
        "utf8"
      );

      if (!command.includes("vicinae-browser-link")) continue;

      const status = await readFile(
        `/proc/${pid}/status`,
        "utf8"
      );

      const match = status.match(/^PPid:\s+(\d+)/m);
      if (!match) continue;

      const parentPid = Number(match[1]);

      const executable = await readlink(
        `/proc/${parentPid}/exe`
      );

      results.push({
        pid,
        parentPid,
        executable,
        command: command.replace(/\0/g, " ").trim(),
      });
    } catch {
      // Process may have exited while scanning.
    }
  }

  return results;
}
