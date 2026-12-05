import { PRESETS } from "../presets";
import type { Store } from "../store";
import { h, panel } from "./dom";

/** Botões de predefinição: trocam cores e estilo, mantendo nome, logo e papel de parede. */
export function mountPresets(store: Store): HTMLElement {
  const row = h("div", { class: "preset-row" });
  for (const p of PRESETS) {
    const c = p.theme.colors;
    const swatch = h("span", { class: "swatches", "aria-hidden": "true" });
    for (const col of [c.bg, c.bubble, c.strip, c.bar, c.accent]) {
      const s = h("span");
      s.style.background = col;
      swatch.append(s);
    }
    const b = h("button", { type: "button", class: "preset" }, swatch, p.label);
    b.addEventListener("click", () =>
      store.update((d) => {
        const keepWordmark = d.wordmark;
        const keepWallpaper = d.wallpaper;
        Object.assign(d, JSON.parse(JSON.stringify(p.theme)));
        d.wallpaper = keepWallpaper;
        // Mantém o logo enviado pelo usuário; o texto vem da predefinição.
        d.wordmark = { ...keepWordmark, text: keepWordmark.kind === "text" ? p.theme.wordmark.text : keepWordmark.text };
      }),
    );
    row.append(b);
  }
  return panel("Predefinições", row);
}
