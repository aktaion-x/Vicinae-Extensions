import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readdir } from "node:fs/promises";
import { join } from "node:path";

const execFileAsync = promisify(execFile);

const extensions = [".jpg", ".jpeg", ".png", ".webp"];


export async function getRandomWallpaper(paths: string[], used: string[]) {

  const images = await getAllWallpapers(paths);

  if (images.length === 0) {
    throw new Error("No wallpapers found!");
  }

  // Pick random image
  let randomImage = images[Math.floor(Math.random() * images.length)];

  if (used.length === images.length) {
    used = [used[used.length - 1]];
  }

  while (true) {
    if (used.includes(randomImage)) {
      randomImage = images[Math.floor(Math.random() * images.length)];
    } else {
      used.push(randomImage);
      break;
    }
  }

  return { wallpaper: randomImage, used }
}

export async function getPreviousWallpaper(paths: string[], used: string[]) {

  const images = await getAllWallpapers(paths);

  if (images.length === 0) {
    throw new Error("No wallpapers found!");
  }

  // Pick random image
  let randomImage = images[Math.floor(Math.random() * images.length)];

  if (used.length === images.length) {
    used = [used[used.length - 1]];
  }

  while (true) {
    if (used.includes(randomImage)) {
      randomImage = images[Math.floor(Math.random() * images.length)];
    } else {
      used.push(randomImage);
      break;
    }
  }

  return { wallpaper: randomImage, used }
}

export async function setWallpaper(image: string, options: WallpaperOptions = {}) {
  const {
    transition = "random",
    duration = 1,
    fps = 60,
    resize = "crop",
    // step = 10,
    monitor
  } = !options.useDefault ? options : {};

  const args = [
    "img",
    "--transition-type", transition,
    "--transition-duration", String(duration),
    "--transition-fps", String(fps),
    // "--transition-step", String(step),
    "--resize", resize
  ];

  if (monitor) {
    args.push("--outputs", monitor);
  }

  args.push(image);

  try {
    await execFileAsync("awww", args);
    console.log(`Wallpaper changed successfully! file://${image}`);
  } catch (error) {
    console.error("Failed to change wallpaper:", error);
    throw error;
  }
}

export async function getAllWallpapers(dirs: string[]) {
  const seen = new Set<string>();

  const array = await Promise.all(
    dirs.map(async dir => {
      const data = await readdir(dir);

      return data
        .filter(file =>
          extensions.includes(
            file.substring(file.lastIndexOf(".")).toLowerCase()
          )
        )
        .filter(file => {
          if (seen.has(file)) return false;

          seen.add(file);
          return true;
        })
        .map(file => `${dir}/${file}`);
    })
  );

  return array.flat();
}

export function createStorage(paths: string[], columns?: number): WallpaperStorage {
  return {
    paths: paths,
    id: crypto.randomUUID(),
    columns: columns || 3,
    used: [],
    currentWallpaper: '',
    favorites: [],
    filter: 'all'
  }
}


export function validateStorage(data: unknown): WallpaperStorage {
  let obj: Record<string, unknown> = {};

  if (typeof data === "string") {
    try {
      const parsed: unknown = JSON.parse(data);

      if (
        typeof parsed === "object" &&
        parsed !== null &&
        !Array.isArray(parsed)
      ) {
        obj = parsed as Record<string, unknown>;
      }
    } catch {
      return {
        paths: ["/home/aktaion/Pictures"],
        id: crypto.randomUUID(),
        columns: 3,
        used: [],
        currentWallpaper: '',
        favorites: [],
        filter: 'all'
      }
    }
  }

  return {
    id: typeof obj.id === "string" ? obj.id : crypto.randomUUID(),

    paths: Array.isArray(obj.paths)
      ? obj.paths.filter((p): p is string => typeof p === "string")
      : ["/home/aktaion/Pictures"],

    used: Array.isArray(obj.used)
      ? obj.used.filter((p): p is string => typeof p === "string")
      : [],

    columns:
      Number.isInteger(obj.columns) && (obj.columns as number) > 0
        ? obj.columns as number
        : 3,
    currentWallpaper: String(obj.currentWallpaper),
    favorites: Array.isArray(obj.favorites)
      ? obj.favorites.filter((p): p is string => typeof p === "string")
      : [""],
    filter: String(obj.filter)
  };
}