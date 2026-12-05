import { hexToRgb, quantize, rgbToHex, toFontColor } from "../ds/color";
import type { Store } from "../store";
import type { ThemeColors } from "../theme";
import { h, panel } from "./dom";

const GROUPS: [string, [keyof ThemeColors, string][]][] = [
  [
    "Fundo",
    [
      ["bg", "Fundo"],
      ["pattern", "Padrão"],
      ["bar", "Barra L/R"],
    ],
  ],
  [
    "Tela de cima",
    [
      ["strip", "Faixa de status"],
      ["dateTime", "Data e hora"],
      ["frame", "Moldura da foto"],
    ],
  ],
  [
    "Balão e caixas",
    [
      ["bubble", "Balão"],
      ["title", "Título do jogo"],
      ["accent", "Destaque"],
    ],
  ],
  [
    "Traço",
    [
      ["border", "Borda"],
      ["shadow", "Sombra"],
      ["wordmark", "Logo em texto"],
    ],
  ],
];

function colorRow(store: Store, key: keyof ThemeColors, label: string): HTMLElement {
  const id = `color-${key}`;
  const picker = h("input", { type: "color", id });
  const hex = h("input", {
    type: "text",
    class: "hex",
    maxlength: 7,
    spellcheck: "false",
    "aria-label": `${label} (hex)`,
  });
  const ds = h("small", { class: "ds-value" });

  const set = (v: string) =>
    store.update((d) => {
      d.colors[key] = v.toLowerCase();
    });
  picker.addEventListener("input", () => set(picker.value));
  hex.addEventListener("change", () => {
    const v = hex.value.trim();
    if (/^#?[0-9a-f]{6}$/i.test(v)) set(v.startsWith("#") ? v : `#${v}`);
    else hex.value = store.get().colors[key];
  });

  const sync = () => {
    const v = store.get().colors[key];
    picker.value = v;
    if (document.activeElement !== hex) hex.value = v;
    const q = quantize(hexToRgb(v));
    ds.textContent = `DS ${rgbToHex(q)} · ${toFontColor(q)}`;
    ds.title = "Cor real no DS (RGB555) e valor BGR555 usado no theme.ini";
  };
  store.subscribe(sync);
  sync();

  return h(
    "div",
    { class: "color-row" },
    picker,
    h("label", { for: id }, label),
    hex,
    ds,
  );
}

export function mountPalette(store: Store): HTMLElement {
  const groups = GROUPS.map(([title, rows]) =>
    h(
      "fieldset",
      { class: "color-group" },
      h("legend", {}, title),
      ...rows.map(([k, l]) => colorRow(store, k, l)),
    ),
  );
  return panel("Cores", h("div", { class: "color-grid" }, ...groups));
}
