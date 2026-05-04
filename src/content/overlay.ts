import { MarkerRecord, Settings } from "../shared/types";

export function ensureOverlayRoot(): HTMLDivElement {
  let root = document.querySelector<HTMLDivElement>("#viewnamber-overlay-root");
  if (!root) {
    root = document.createElement("div");
    root.id = "viewnamber-overlay-root";
    root.style.position = "fixed";
    root.style.left = "0";
    root.style.top = "0";
    root.style.width = "100%";
    root.style.height = "100%";
    root.style.pointerEvents = "none";
    document.documentElement.appendChild(root);
  }
  return root;
}

export function applyTheme(settings: Settings): void {
  const root = ensureOverlayRoot();
  const theme = settings.theme;
  root.style.setProperty("--vn-bg", theme.background);
  root.style.setProperty("--vn-color", theme.color);
  root.style.setProperty("--vn-border-color", theme.borderColor);
  root.style.setProperty("--vn-border-width", `${theme.borderWidth}px`);
  root.style.setProperty("--vn-size", `${theme.size}px`);
  root.style.setProperty("--vn-font-size", `${theme.fontSize}px`);
  root.style.setProperty("--vn-radius", `${theme.borderRadius}px`);
  root.style.zIndex = String(theme.zIndex);
}

export function createMarkerNode(record: MarkerRecord): HTMLDivElement {
  const node = document.createElement("div");
  node.className = "viewnamber-marker";
  node.dataset.markerId = record.id;
  node.textContent = String(record.number);
  node.style.pointerEvents = "auto";
  return node;
}

export function placeMarkerNode(node: HTMLElement, x: number, y: number): void {
  node.style.transform = `translate(${x}px, ${y}px)`;
}
