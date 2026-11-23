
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
const extensions = [".jpg", ".jpeg", ".png", ".webp"];


export async function getRandomWallpaper(dir: string) {

  const images = await getAllWallpapers(dir);

  if (images.length === 0) {
    throw new Error("No wallpapers found!");
  }

  // Pick random image
  const randomImage =
    images[Math.floor(Math.random() * images.length)];

  const imagePath = join(dir, randomImage);

  return imagePath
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