import type { Store } from "../store";
import type { Pattern } from "../theme";
import { h, panel, rangeField, selectField, textField } from "./dom";

const PATTERNS: [Pattern, string][] = [
  ["none", "Liso"],
  ["grid", "Grade"],
  ["stripes", "Listras"],
  ["dots", "Bolinhas"],
  ["checker", "Xadrez"],
];

export function mountStyle(store: Store): HTMLElement {
  return panel(
    "Estilo",
    textField(
      store,
      "Nome do tema (vira o nome da pasta)",
      (t) => t.name,
      (t, v) => (t.name = v),
      { maxlength: 32 },
    ),
    h(
      "div",
      { class: "field-grid" },
      selectField(store, "Padrão do fundo", PATTERNS, (t) => t.pattern, (t, v) => (t.pattern = v)),
      rangeField(store, "Borda", { min: 0, max: 5, unit: "px" }, (t) => t.borderWidth, (t, v) => (t.borderWidth = v)),
      rangeField(store, "Sombra dura", { min: 0, max: 6, unit: "px" }, (t) => t.shadowOffset, (t, v) => (t.shadowOffset = v)),
      rangeField(store, "Cantos", { min: 0, max: 10, unit: "px" }, (t) => t.radius, (t, v) => (t.radius = v)),
    ),
  );
}
