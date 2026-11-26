
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export interface AptPackage {
  name: string;
  description: string;
  installed: boolean;
  installedVersion?: string;
}

interface InstalledPackage {
  version: string;
}

const PACKAGE_NAME_REGEX =
  /^[a-z0-9][a-z0-9+.-]*(?::[a-z0-9-]+)?$/;

async function run(
  command: string,
  args: string[]
): Promise<string> {
  const { stdout } = await execFileAsync(command, args, {
    encoding: "utf8",
    timeout: 10000,
    maxBuffer: 20 * 1024 * 1024,
  });

  return stdout;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getInstalledPackages(): Promise<
  Map<string, InstalledPackage>
> {
  const output = await run("dpkg-query", [
    "-W",
    "-f=${binary:Package}\\t${Version}\\t${db:Status-Status}\\n",
  ]);

  const installed = new Map<string, InstalledPackage>();

  for (const line of output.split("\n")) {
    const [name, version, status] = line.split("\t");

    if (name && version && status === "installed") {
      installed.set(name, { version });
      installed.set(name.split(":")[0], { version });
    }
  }

  return installed;
}

export async function searchPackages(
  query: string
): Promise<AptPackage[]> {
  const normalized = query.trim();

  if (!normalized) {
    return [];
  }

  if (normalized.length > 100) {
    throw new Error("Search query is too long.");
  }

  const pattern = escapeRegex(normalized);

  const [searchOutput, installedPackages] =
    await Promise.all([
      run("apt-cache", ["search", pattern]),
      getInstalledPackages(),
    ]);

  const results: AptPackage[] = [];

  for (const line of searchOutput.split("\n")) {
    const separator = line.indexOf(" - ");

    if (separator === -1) {
      continue;
    }

    const name = line.slice(0, separator).trim();
    const description = line.slice(separator + 3).trim();

    if (!PACKAGE_NAME_REGEX.test(name)) {
      continue;
    }

    const installed =
      installedPackages.get(name);

    results.push({
      name,
      description,
      installed: Boolean(installed),
      installedVersion: installed?.version,
    });
  }

  return results;
}
