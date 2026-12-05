/** Estado editável de um tema (tudo serializável, sem imagens). */

export type Pattern = "none" | "grid" | "stripes" | "dots" | "checker";

export type ThemeColors = {
  /** Fundo das telas. */
  bg: string;
  /** Cor do padrão desenhado sobre o fundo. */
  pattern: string;
  /** Faixa de status (topo da tela de cima). */
  strip: string;
  /** Texto de data/hora na faixa de status. */
  dateTime: string;
  /** Moldura ao redor da foto do usuário. */
  frame: string;
  /** Preenchimento do balão de título. */
  bubble: string;
  /** Texto do título dentro do balão. */
  title: string;
  /** Bordas (balão, caixas, barra). */
  border: string;
  /** Sombra dura. */
  shadow: string;
  /** Barra inferior (botões L/R). */
  bar: string;
  /** Destaque: caixa de mover ícone e detalhes. */
  accent: string;
  /** Cor do logotipo em texto. */
  wordmark: string;
  /** Contorno do logotipo. */
  wordmarkOutline: string;
  /** Plaquinha atrás do logotipo. */
  wordmarkPlate: string;
};

export type WordmarkKind = "text" | "image";
export type WordmarkFont = "archivo" | "inter" | "bebas" | "pixelify" | "press";
export type WallpaperTarget = "top" | "bottom" | "both";

export type ThemeConfig = {
  name: string;
  colors: ThemeColors;
  pattern: Pattern;
  /** Espessura das bordas, px. */
  borderWidth: number;
  /** Deslocamento da sombra dura, px. */
  shadowOffset: number;
  /** Raio dos cantos, px. */
  radius: number;
  wordmark: {
    kind: WordmarkKind;
    text: string;
    /** Centro, em px da tela de baixo. */
    x: number;
    y: number;
    scale: number;
    font: WordmarkFont;
    /** Espessura do contorno, px (0 = sem contorno). */
    outline: number;
    /** Deslocamento da sombra do texto, px. */
    shadow: number;
    /** Desenha uma plaquinha neo-brutalista atrás do logo. */
    plate: boolean;
  };
  wallpaper: {
    target: WallpaperTarget;
    zoom: number;
    offsetX: number;
    offsetY: number;
    opacity: number;
  };
};

export const DEFAULT_WORDMARK: ThemeConfig["wordmark"] = {
  kind: "text",
  text: "oprimo.dev",
  x: 128,
  y: 48,
  scale: 1,
  font: "archivo",
  outline: 0,
  shadow: 2,
  plate: false,
};

export const DEFAULT_WALLPAPER: ThemeConfig["wallpaper"] = {
  target: "top",
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  opacity: 1,
};

export function cloneTheme(t: ThemeConfig): ThemeConfig {
  return JSON.parse(JSON.stringify(t)) as ThemeConfig;
}

/** Nome de pasta seguro para o cartão SD (FAT32). */
export function folderName(name: string): string {
  const clean = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9 _-]/g, "")
    .trim()
    .replace(/\s+/g, " ");
  return (clean || "MeuTema").slice(0, 32);
}
