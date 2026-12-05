import {
  DEFAULT_WALLPAPER,
  DEFAULT_WORDMARK,
  type ThemeConfig,
} from "./theme";

export type Preset = { id: string; label: string; theme: ThemeConfig };

/** Paleta do primo-brutality (oprimo.dev). */
const primo: ThemeConfig = {
  name: "Primo",
  colors: {
    bg: "#f4f4f0",
    pattern: "#e5e5e0",
    strip: "#ffc900",
    dateTime: "#000000",
    frame: "#000000",
    bubble: "#ff90e8",
    title: "#000000",
    border: "#000000",
    shadow: "#000000",
    bar: "#23a094",
    accent: "#ff90e8",
    wordmark: "#000000",
    wordmarkOutline: "#f4f4f0",
    wordmarkPlate: "#ffc900",
  },
  pattern: "grid",
  borderWidth: 3,
  shadowOffset: 4,
  radius: 0,
  wordmark: { ...DEFAULT_WORDMARK, text: "oprimo.dev" },
  wallpaper: { ...DEFAULT_WALLPAPER },
};

const meiaNoite: ThemeConfig = {
  name: "Meia-noite",
  colors: {
    bg: "#14141c",
    pattern: "#1e1e2b",
    strip: "#0b0b10",
    dateTime: "#c8c8ff",
    frame: "#f4f4f0",
    bubble: "#f4f4f0",
    title: "#14141c",
    border: "#000000",
    shadow: "#000000",
    bar: "#2a2a3c",
    accent: "#7aa2ff",
    wordmark: "#7aa2ff",
    wordmarkOutline: "#000000",
    wordmarkPlate: "#14141c",
  },
  pattern: "stripes",
  borderWidth: 2,
  shadowOffset: 3,
  radius: 4,
  wordmark: { ...DEFAULT_WORDMARK, text: "meia-noite" },
  wallpaper: { ...DEFAULT_WALLPAPER },
};

const limao: ThemeConfig = {
  name: "Limao",
  colors: {
    bg: "#ffc900",
    pattern: "#ffd84d",
    strip: "#000000",
    dateTime: "#ffc900",
    frame: "#000000",
    bubble: "#ffffff",
    title: "#000000",
    border: "#000000",
    shadow: "#000000",
    bar: "#23a094",
    accent: "#ff90e8",
    wordmark: "#000000",
    wordmarkOutline: "#ffffff",
    wordmarkPlate: "#ffffff",
  },
  pattern: "dots",
  borderWidth: 3,
  shadowOffset: 4,
  radius: 0,
  wordmark: { ...DEFAULT_WORDMARK, text: "limão" },
  wallpaper: { ...DEFAULT_WALLPAPER },
};

const oceano: ThemeConfig = {
  name: "Oceano",
  colors: {
    bg: "#0f4c5c",
    pattern: "#13606f",
    strip: "#0a3540",
    dateTime: "#e0fbfc",
    frame: "#e0fbfc",
    bubble: "#e0fbfc",
    title: "#0a3540",
    border: "#0a3540",
    shadow: "#082a33",
    bar: "#0a3540",
    accent: "#ffc900",
    wordmark: "#e0fbfc",
    wordmarkOutline: "#0a3540",
    wordmarkPlate: "#0a3540",
  },
  pattern: "stripes",
  borderWidth: 2,
  shadowOffset: 2,
  radius: 6,
  wordmark: { ...DEFAULT_WORDMARK, text: "oceano" },
  wallpaper: { ...DEFAULT_WALLPAPER },
};

export const PRESETS: Preset[] = [
  { id: "primo", label: "Primo", theme: primo },
  { id: "meia-noite", label: "Meia-noite", theme: meiaNoite },
  { id: "limao", label: "Limão", theme: limao },
  { id: "oceano", label: "Oceano", theme: oceano },
];
