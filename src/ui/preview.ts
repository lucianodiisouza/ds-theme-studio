import { hexToRgb, quantize, rgbToHex } from "../ds/color";
import { BUBBLE, PHOTO, SCREEN_H, SCREEN_W } from "../ds/layout";
import { makeCanvas, renderScreen, type Assets, type ScreenId } from "../render";
import type { Store } from "../store";
import type { ThemeConfig } from "../theme";
import { h } from "./dom";

type BottomView = Exclude<ScreenId, "top">;

const BOTTOM_TABS: [BottomView, string][] = [
  ["bottom", "Menu"],
  ["bottom_bubble", "Balão"],
  ["bottom_moving", "Movendo"],
];

const ds = (hex: string) => rgbToHex(quantize(hexToRgb(hex)));

/** Elementos que o jogo desenha por cima (só para a prévia). */
function drawTopOverlay(ctx: CanvasRenderingContext2D, t: ThemeConfig) {
  // "Foto" de exemplo na área magenta.
  ctx.save();
  ctx.beginPath();
  ctx.rect(PHOTO.x0, PHOTO.y0, PHOTO.x1 - PHOTO.x0 + 1, PHOTO.y1 - PHOTO.y0 + 1);
  ctx.clip();
  const g = ctx.createLinearGradient(PHOTO.x0, PHOTO.y0, PHOTO.x1, PHOTO.y1);
  g.addColorStop(0, "#6fb7ff");
  g.addColorStop(1, "#c9f0c4");
  ctx.fillStyle = g;
  ctx.fillRect(PHOTO.x0, PHOTO.y0, PHOTO.x1 - PHOTO.x0 + 1, PHOTO.y1 - PHOTO.y0 + 1);
  ctx.fillStyle = "#3b7d3b";
  ctx.beginPath();
  ctx.ellipse(128, 190, 150, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff6a8";
  ctx.beginPath();
  ctx.arc(190, 62, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Volume, data/hora e bateria.
  const c = ds(t.colors.dateTime);
  ctx.fillStyle = c;
  ctx.fillRect(4, 7, 3, 5);
  ctx.beginPath();
  ctx.moveTo(7, 7);
  ctx.lineTo(11, 4);
  ctx.lineTo(11, 15);
  ctx.lineTo(7, 12);
  ctx.fill();
  ctx.font = "bold 10px ui-monospace, monospace";
  ctx.textBaseline = "top";
  ctx.textAlign = "right";
  ctx.fillText("05/12  12:34", 228, 5);
  ctx.strokeStyle = c;
  ctx.lineWidth = 1;
  ctx.strokeRect(235.5, 5.5, 15, 8);
  ctx.fillRect(251, 8, 2, 3);
  ctx.fillRect(237, 7, 9, 5);
}

function drawBottomOverlay(ctx: CanvasRenderingContext2D, t: ThemeConfig, view: BottomView) {
  // Ícones de jogo de exemplo.
  const icon = (x: number, y: number, s: number, hue: number) => {
    ctx.fillStyle = "#000";
    ctx.fillRect(x - s / 2 - 1, y - s / 2 - 1, s + 2, s + 2);
    ctx.fillStyle = `hsl(${hue} 70% 55%)`;
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
    ctx.fillStyle = "#fff";
    ctx.fillRect(x - s / 6, y - s / 6, s / 3, s / 3);
  };
  if (view === "bottom_moving") {
    icon(128, 45, 32, 330);
  } else {
    [52, 128, 204].forEach((x, i) => icon(x, 120, i === 1 ? 40 : 32, [200, 330, 45][i]));
  }
  if (view === "bottom_bubble") {
    ctx.fillStyle = ds(t.colors.title);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 13px system-ui, sans-serif";
    const cx = (BUBBLE.x0 + BUBBLE.x1) / 2;
    ctx.fillText("Jogo de Exemplo", cx, 30);
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillText("Primo Studios", cx, 48);
  }
  // Botões L e R.
  ctx.fillStyle = "rgba(255,255,255,.85)";
  ctx.font = "bold 10px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText("L", 6, 181);
  ctx.textAlign = "right";
  ctx.fillText("R", 250, 181);
}

export type Preview = {
  element: HTMLElement;
  refresh(): void;
  topCanvas: HTMLCanvasElement;
  bottomCanvas: HTMLCanvasElement;
  bottomView(): BottomView;
};

export function mountPreview(store: Store, assets: Assets): Preview {
  const topCanvas = makeCanvas();
  const bottomCanvas = makeCanvas();
  topCanvas.className = bottomCanvas.className = "screen";
  topCanvas.setAttribute("aria-label", "Tela de cima");
  bottomCanvas.setAttribute("aria-label", "Tela de baixo");

  let view: BottomView = "bottom";
  let overlay = true;
  const buf = makeCanvas();

  const tabs = h("div", { class: "tabs", role: "tablist" });
  const tabButtons = BOTTOM_TABS.map(([id, label]) => {
    const b = h("button", { type: "button", role: "tab", class: "tab" }, label);
    b.addEventListener("click", () => {
      view = id;
      refresh();
    });
    tabs.append(b);
    return [id, b] as const;
  });

  const overlayToggle = h("input", { type: "checkbox", checked: true });
  overlayToggle.addEventListener("change", () => {
    overlay = overlayToggle.checked;
    refresh();
  });

  const paint = (canvas: HTMLCanvasElement, id: ScreenId) => {
    const t = store.get();
    renderScreen(id, t, assets, buf);
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, SCREEN_W, SCREEN_H);
    ctx.drawImage(buf, 0, 0);
    if (!overlay) return;
    if (id === "top") drawTopOverlay(ctx, t);
    else drawBottomOverlay(ctx, t, id);
  };

  let queued = false;
  function refresh() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      paint(topCanvas, "top");
      paint(bottomCanvas, view);
      for (const [id, b] of tabButtons) b.setAttribute("aria-selected", String(id === view));
    });
  }
  store.subscribe(refresh);
  refresh();

  const element = h(
    "div",
    { class: "preview" },
    h(
      "div",
      { class: "console" },
      h("div", { class: "shell shell-top" }, topCanvas),
      h("div", { class: "hinge" }),
      h("div", { class: "shell shell-bottom" }, bottomCanvas),
    ),
    h(
      "div",
      { class: "preview-bar" },
      tabs,
      h("label", { class: "check" }, overlayToggle, "Mostrar ícones de exemplo"),
    ),
    h(
      "p",
      { class: "hint" },
      "Prévia em 5 bits por canal, igual ao DS. Arraste na tela de cima para mover o papel de parede; na tela de baixo (aba Menu), para mover o logo.",
    ),
  );

  return { element, refresh, topCanvas, bottomCanvas, bottomView: () => view };
}
