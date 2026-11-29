import { LocalStorage, Wallpaper } from "@vicinae/api/dist";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readdir } from "node:fs/promises";
import { join } from "node:path";

const execFileAsync = promisify(execFile);

interface WallpaperOptions {
  transition?: string;
  duration?: number;
  fps?: number;
  resize?: "crop" | "fit" | "stretch" | "no";
  monitor?: string;
}
interface WallpaperHistory {
  path: string;
  items: string[]
}
const extensions = [".jpg", ".jpeg", ".png", ".webp"];


export async function getRandomWallpaper(path: string, items: string[]) {

  const images = await getAllWallpapers(path);

  if (images.length === 0) {
    throw new Error("No wallpapers found!");
  }

  // Pick random image
  let randomImage = images[Math.floor(Math.random() * images.length)];

  if (items.length === images.length) {
    items = [];
    console.log('All images have been used\n-----------------------------');
  }

  while (true) {
    if (items.includes(randomImage)) {
      randomImage = images[Math.floor(Math.random() * images.length)];
    } else {
      items.push(randomImage);
      break;
    }
  }

  const wallpaper = join(path, randomImage);

  return { wallpaper, items }
}

export async function setWallpaper(image: string, options: WallpaperOptions = {}) {
  const {
    transition = "random",
    duration = 1,
    fps = 60,
    resize = "crop",
    monitor
  } = options;

  const args = [
    "img",
    "--transition-type", transition,
    "--transition-duration", String(duration),
    "--transition-fps", String(fps),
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


export async function getAllWallpapers(dir: string) {
  // output filename.ext
  const files = await readdir(dir);

  // Filter image files
  const images = files.filter(file =>
    extensions.includes(
      file.substring(file.lastIndexOf(".")).toLowerCase()
    )
  );

  return images;
}