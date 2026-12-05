import { buildThemeZip, downloadBlob } from "../exportZip";
import type { Assets } from "../render";
import type { Store } from "../store";
import { folderName } from "../theme";
import { h, panel } from "./dom";

export function mountExport(store: Store, assets: Assets): HTMLElement {
  const btn = h("button", { type: "button", class: "btn btn-primary btn-big" }, "Baixar tema (.zip)");
  const tree = h("pre", { class: "tree" });
  const sync = () => {
    const name = folderName(store.get().name);
    tree.textContent = [
      "_nds/TWiLightMenu/dsimenu/themes/",
      `└─ ${name}/`,
      "   ├─ theme.ini",
      "   ├─ grf/bubble.bmp",
      "   └─ background/",
      "      ├─ top.png",
      "      ├─ bottom.png",
      "      ├─ bottom_bubble.png",
      "      └─ bottom_moving.png",
    ].join("\n");
  };
  store.subscribe(sync);
  sync();

  btn.addEventListener("click", async () => {
    btn.disabled = true;
    btn.textContent = "Gerando…";
    try {
      const t = store.get();
      const blob = await buildThemeZip(t, assets);
      downloadBlob(blob, `${folderName(t.name)}-twilight-dsi.zip`);
    } catch (e) {
      alert(`Erro ao gerar o tema: ${(e as Error).message}`);
    } finally {
      btn.disabled = false;
      btn.textContent = "Baixar tema (.zip)";
    }
  });

  return panel(
    "Exportar",
    btn,
    tree,
    h(
      "ol",
      { class: "steps" },
      h("li", {}, "Copie a pasta ", h("code", {}, "_nds"), " do zip para a raiz do cartão SD (ela se junta à que já existe)."),
      h("li", {}, "No TWiLight Menu++ (tema Nintendo DSi), abra Configurações › Ajustes de interface › Tema Personalizado."),
      h("li", {}, "Escolha seu tema com A. Pronto!"),
    ),
  );
}
