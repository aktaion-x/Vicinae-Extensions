import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { mkdir, copyFile } from "node:fs/promises";

const execFileAsync = promisify(execFile);
const exec = promisify(execFile);

async function hyprctl<T>(...args: string[]): Promise<T> {
  const { stdout } = await execFileAsync("hyprctl", args);
  return JSON.parse(stdout) as T;
}

// Types

export interface Workspace {
  id: number;
  name: string;
  monitor: string;
  windows: number;
  hasfullscreen: boolean;
  lastwindowtitle: string;
}

export interface Window {
  address: string;
  mapped: boolean;
  hidden: boolean;
  workspace: {
    id: number;
    name: string;
  };
  floating: boolean;
  monitor: number;
  class: string;
  title: string;
  initialClass: string;
  initialTitle: string;
  pid: number;
  icon: string;
}

export interface WorkspaceWithWindows extends Workspace {
  clients: Window[];
}

// 1. Get all workspaces

export async function getWorkspaces(): Promise<Workspace[]> {
  return hyprctl<Workspace[]>("-j", "workspaces");
}

// 1. Get active workspace

export async function getActiveWorkspace(): Promise<Workspace> {
  return hyprctl<Workspace>("-j", "activeworkspace");
}

// 2. Get all windows

export async function getWindows(): Promise<Window[]> {
  return hyprctl<Window[]>("-j", "clients");
}

// 3. Get workspaces with their windows

export async function getWorkspaceWindows(): Promise<WorkspaceWithWindows[]> {
  const [workspaces, windows] = await Promise.all([
    getWorkspaces(),
    getWindows(),
    // getActiveWorkspace()
  ]);

  // const icon = await ;

  // console.log({ icon });

  const clin = await Promise.all(
    windows.map(async window => {
      window.icon = await getWindowIconPath(`${window.class}`, window.address) || "";
      return window;
    })
  );

  const data = workspaces.map((workspace) => ({
    ...workspace,
    clients: clin.filter(
      (window) => window.workspace.id === workspace.id),
  })).sort((a, b) => a.id - b.id);

  return data;
}

// 4. Switch workspace by ID

export async function switchWorkspace(id: number): Promise<void> {
  if (!Number.isInteger(id)) {
    throw new Error("Workspace ID must be an integer");
  }
  console.log({ id });


  const luaExpression =
    `hl.dsp.focus({ workspace = "${id}" })`;

  const { stdout } = await execFileAsync("hyprctl", [
    "dispatch",
    luaExpression,
  ]);

  if (!stdout.trim().startsWith("ok")) {
    throw new Error(`Failed to switch workspace: ${stdout}`);
  }
}

// 5. Get windows icons

export async function getWindowIconPath(
  appClass: string,
  windowId: string
): Promise<string | undefined> {
  const iconName = appClass.toLowerCase();

  const iconDirs = [
    `${process.env.HOME}/.local/share/icons`,
    `${process.env.HOME}/.icons`,
    "/usr/share/icons",
    "/usr/share/pixmaps",
  ];

  for (const dir of iconDirs) {
    try {
      const { stdout } = await exec("find", [
        dir,
        "-type",
        "f",
        "(",
        "-iname",
        `${iconName}.png`,
        "-o",
        "-iname",
        `${iconName}.svg`,
        "-o",
        "-iname",
        `${iconName}.xpm`,
        ")",
        "-print",
        "-quit",
      ]);

      const source = stdout.trim();

      if (!source) continue;

      const outputDir = `/tmp/window-${windowId}`;
      await mkdir(outputDir, { recursive: true });

      const extension = path.extname(source);
      const output = path.join(outputDir, `icon${extension}`);

      await copyFile(source, output);

      return output;
    } catch {
      continue;
    }
  }

  return undefined;
}