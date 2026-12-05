import { PRESETS } from "./presets";
import type { Assets } from "./render";
import { createStore } from "./store";
import { h } from "./ui/dom";
import { mountPalette } from "./ui/palette";
import { mountPreview } from "./ui/preview";

const store = createStore(PRESETS[0].theme);
const assets: Assets = { wallpaper: null, wordmark: null };

const preview = mountPreview(store, assets);
const controls = h("div", { class: "controls" }, mountPalette(store));

document.querySelector("#app")!.replaceChildren(
  h("main", { class: "layout" }, preview.element, controls),
);
