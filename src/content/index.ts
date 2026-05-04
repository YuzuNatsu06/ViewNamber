import { getOrCreateSession, getState, normalizeUrl, setState } from "../shared/storage";
import { MarkerRecord } from "../shared/types";
import { enableDrag } from "./drag";
import { createMarkerFromClick } from "./numbering";
import { applyTheme, createMarkerNode, ensureOverlayRoot, placeMarkerNode } from "./overlay";
import { calculateRelativeOffset, toViewportPosition } from "./relativePosition";

const overlay = ensureOverlayRoot();
const markerNodes = new Map<string, HTMLElement>();
let currentUrlKey = normalizeUrl(location.href);

void init();

async function init(): Promise<void> {
  const state = await getState();
  applyTheme(state.settings);
  await renderAll();

  document.addEventListener("click", async (event) => {
    if (!state.settings.enabled) return;
    const target = event.target as Element | null;
    if (!target) return;
    if ((target as HTMLElement).closest("#viewnamber-overlay-root")) return;

    const result = await getOrCreateSession(currentUrlKey);
    const marker = createMarkerFromClick(result.session, target, event.clientX, event.clientY);
    result.session.markers.push(marker);
    await setState(result.state);
    renderMarker(marker);
  }, true);

  window.addEventListener("resize", () => void renderAll());
  document.addEventListener("scroll", () => void renderAll(), true);
}

async function renderAll(): Promise<void> {
  overlay.replaceChildren();
  markerNodes.clear();
  const { session, state } = await getOrCreateSession(currentUrlKey);
  applyTheme(state.settings);
  for (const marker of session.markers) {
    renderMarker(marker);
  }
}

function resolveTarget(record: MarkerRecord): Element | null {
  if (record.targetSelector) {
    const exact = document.querySelector(record.targetSelector);
    if (exact) return exact;
  }
  return null;
}

function renderMarker(record: MarkerRecord): void {
  const target = resolveTarget(record);
  const node = createMarkerNode(record);
  overlay.appendChild(node);
  markerNodes.set(record.id, node);

  const fallback = {
    x: record.anchorRectAtCreate.x + record.anchorRectAtCreate.width * record.relativeOffset.xRatio,
    y: record.anchorRectAtCreate.y + record.anchorRectAtCreate.height * record.relativeOffset.yRatio
  };

  const position = target
    ? toViewportPosition(target, record.relativeOffset, record.manualPixelOffset)
    : { x: fallback.x + record.manualPixelOffset.x, y: fallback.y + record.manualPixelOffset.y };

  placeMarkerNode(node, position.x, position.y);

  enableDrag(
    node,
    record,
    (x, y) => {
      const targetForPreview = resolveTarget(record);
      const preview = targetForPreview
        ? toViewportPosition(targetForPreview, record.relativeOffset, { x, y })
        : { x: fallback.x + x, y: fallback.y + y };
      placeMarkerNode(node, preview.x, preview.y);
    },
    async (x, y) => {
      const { state, session } = await getOrCreateSession(currentUrlKey);
      const targetRecord = session.markers.find((m) => m.id === record.id);
      if (!targetRecord) return;

      const targetElement = resolveTarget(targetRecord);
      if (targetElement) {
        const base = toViewportPosition(targetElement, targetRecord.relativeOffset, { x: 0, y: 0 });
        const droppedX = base.x + x;
        const droppedY = base.y + y;
        targetRecord.relativeOffset = calculateRelativeOffset(targetElement, droppedX, droppedY);
        const snapped = toViewportPosition(targetElement, targetRecord.relativeOffset, { x: 0, y: 0 });
        targetRecord.manualPixelOffset = { x: droppedX - snapped.x, y: droppedY - snapped.y };
      } else {
        targetRecord.manualPixelOffset = { x, y };
      }

      targetRecord.updatedAt = Date.now();
      await setState(state);
      await renderAll();
    }
  );
}
