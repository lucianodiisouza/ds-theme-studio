import type { Store } from "../store";
import type { ThemeConfig } from "../theme";

type Attrs = Record<string, string | number | boolean | undefined>;

/** Cria um elemento com atributos e filhos. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: (Node | string | null | undefined)[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (k === "class") el.className = String(v);
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of children) if (c != null) el.append(c);
  return el;
}

let uid = 0;
const nextId = (p: string) => `${p}-${++uid}`;

/** Painel com título (seção dos controles). */
export function panel(title: string, ...children: Node[]): HTMLElement {
  return h("section", { class: "panel" }, h("h2", {}, title), ...children);
}

export function rangeField(
  store: Store,
  label: string,
  opts: { min: number; max: number; step?: number; unit?: string },
  get: (t: ThemeConfig) => number,
  set: (t: ThemeConfig, v: number) => void,
): HTMLElement {
  const id = nextId("range");
  const input = h("input", {
    type: "range",
    id,
    min: opts.min,
    max: opts.max,
    step: opts.step ?? 1,
  });
  const out = h("output", { for: id });
  const sync = (t: ThemeConfig) => {
    const v = get(t);
    if (document.activeElement !== input) input.value = String(v);
    out.textContent = `${Number.isInteger(v) ? v : v.toFixed(2)}${opts.unit ?? ""}`;
  };
  input.addEventListener("input", () =>
    store.update((d) => set(d, Number(input.value))),
  );
  store.subscribe(sync);
  sync(store.get());
  return h("div", { class: "field" }, h("label", { for: id }, label), input, out);
}

export function selectField<T extends string>(
  store: Store,
  label: string,
  options: [T, string][],
  get: (t: ThemeConfig) => T,
  set: (t: ThemeConfig, v: T) => void,
): HTMLElement {
  const id = nextId("select");
  const select = h("select", { id });
  for (const [value, text] of options) select.append(h("option", { value }, text));
  const sync = (t: ThemeConfig) => (select.value = get(t));
  select.addEventListener("change", () =>
    store.update((d) => set(d, select.value as T)),
  );
  store.subscribe(sync);
  sync(store.get());
  return h("div", { class: "field" }, h("label", { for: id }, label), select);
}

export function textField(
  store: Store,
  label: string,
  get: (t: ThemeConfig) => string,
  set: (t: ThemeConfig, v: string) => void,
  attrs: Attrs = {},
): HTMLElement {
  const id = nextId("text");
  const input = h("input", { type: "text", id, ...attrs });
  const sync = (t: ThemeConfig) => {
    if (document.activeElement !== input) input.value = get(t);
  };
  input.addEventListener("input", () => store.update((d) => set(d, input.value)));
  store.subscribe(sync);
  sync(store.get());
  return h("div", { class: "field field-wide" }, h("label", { for: id }, label), input);
}

export function checkField(
  store: Store,
  label: string,
  get: (t: ThemeConfig) => boolean,
  set: (t: ThemeConfig, v: boolean) => void,
): HTMLElement {
  const input = h("input", { type: "checkbox" });
  const sync = (t: ThemeConfig) => (input.checked = get(t));
  input.addEventListener("change", () => store.update((d) => set(d, input.checked)));
  store.subscribe(sync);
  sync(store.get());
  return h("label", { class: "check" }, input, label);
}
