import { hexToRgb, mix, toFontColor } from "./ds/color";
import type { ThemeConfig } from "./theme";

/**
 * Paleta de 4 cores da fonte: 1 = transparente, 2 = mais perto do fundo,
 * 4 = cor principal do texto. Os tons do meio fazem o antialias.
 */
function fontPalette(text: string, background: string): string[] {
  const t = hexToRgb(text);
  const b = hexToRgb(background);
  return ["0x0000", toFontColor(mix(b, t, 0.35)), toFontColor(mix(b, t, 0.7)), toFontColor(t)];
}

/**
 * theme.ini no formato do tema "dark" de fábrica
 * (romsel_dsimenutheme/resources/dsimenu_theme_examples/dsi/dark/theme.ini),
 * com as cores de fonte geradas a partir do tema.
 */
export function buildThemeIni(t: ThemeConfig): string {
  const title = fontPalette(t.colors.title, t.colors.bubble);
  const date = fontPalette(t.colors.dateTime, t.colors.strip);
  const rows: [string, string | number][] = [
    ["StartBorderRenderY", 81],
    ["StartBorderSpriteW", 32],
    ["StartBorderSpriteH", 80],
    ["StartTextRenderY", 143],
    ["", ""],
    ["BubbleTipRenderY", 80],
    ["BubbleTipRenderX", 122],
    ["BubbleTipSpriteW", 11],
    ["BubbleTipSpriteH", 8],
    ["", ""],
    ["TitleboxRenderY", 85],
    ["TitleboxMaxLines", 4],
    ["TitleboxTextY", 30],
    ["TitleboxTextW", 240],
    ["TitleboxTextLarge", 1],
    ["", ""],
    ["VolumeRenderX", 4],
    ["VolumeRenderY", 5],
    ["", ""],
    ["ShoulderLRenderY", 172],
    ["ShoulderLRenderX", 0],
    ["", ""],
    ["ShoulderRRenderY", 172],
    ["ShoulderRRenderX", 178],
    ["", ""],
    ["BatteryRenderY", 5],
    ["BatteryRenderX", 235],
    ["", ""],
    ["FontPalette1", title[0]],
    ["FontPalette2", title[1]],
    ["FontPalette3", title[2]],
    ["FontPalette4", title[3]],
    ["", ""],
    ["FontPaletteDateTime1", date[0]],
    ["FontPaletteDateTime2", date[1]],
    ["FontPaletteDateTime3", date[2]],
    ["FontPaletteDateTime4", date[3]],
    ["", ""],
    ["StartTextUserPalette", 1],
    ["StartBorderUserPalette", 1],
    ["ButtonArrowUserPalette", 1],
    ["MovingArrowUserPalette", 1],
    ["LaunchDotsUserPalette", 1],
    ["DialogBoxUserPalette", 1],
    ["UsernameUserPalette", 1],
    ["PurpleBatteryAvailable", 1],
    ["RenderPhoto", 1],
  ];
  const body = rows
    .map(([k, v]) => (k ? `${k.padEnd(24)}= ${v}` : ""))
    .join("\r\n");
  return (
    `; ${t.name} - gerado em ds.oprimo.dev\r\n` +
    `[THEME]\r\n${body}\r\n\r\n` +
    `[MACRO]\r\nTitleboxTextY           = 38\r\nTitleboxTextW           = 224\r\n`
  );
}
