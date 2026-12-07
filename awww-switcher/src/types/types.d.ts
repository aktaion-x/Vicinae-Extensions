interface WallpaperOptions {
  useDefault?: boolean;
  transition?: "none" |
  "simple" |
  "fade" |
  "left" |
  "right" |
  "top" |
  "bottom" |
  "wipe" |
  "wave" |
  "grow" |
  "center" |
  "any" |
  "outer" |
  "random";
  duration?: 0.1 | 0.2 | 0.5 | 1 | 1.5 | 2 | 3 | 5 | 10;
  fps?: 1 | 30 | 60 | 120;
  resize?: "crop" | "fit" | "stretch" | "no";
  step?: 0 | 1 | 2 | 5 | 10 | 20 | 30 | 45 | 60 | 75;
  monitor?: string;
}

interface WallpaperStorage {
  id: string;
  paths: string[];
  used: string[];
  columns: number;
  currentWallpaper: string;
  favorites: string[];
  filter: string;
}

