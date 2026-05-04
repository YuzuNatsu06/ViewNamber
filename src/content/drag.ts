import { MarkerRecord } from "../shared/types";

export function enableDrag(
  node: HTMLElement,
  record: MarkerRecord,
  onPreview: (x: number, y: number) => void,
  onDrop: (x: number, y: number) => Promise<void>
): void {
  let dragStartMouse = { x: 0, y: 0 };
  let dragStartOffset = { ...record.manualPixelOffset };
  let dragging = false;

  node.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    dragging = true;
    dragStartMouse = { x: event.clientX, y: event.clientY };
    dragStartOffset = { ...record.manualPixelOffset };
    node.setPointerCapture(event.pointerId);
  });

  node.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const dx = event.clientX - dragStartMouse.x;
    const dy = event.clientY - dragStartMouse.y;
    const x = dragStartOffset.x + dx;
    const y = dragStartOffset.y + dy;
    onPreview(x, y);
  });

  node.addEventListener("pointerup", async (event) => {
    if (!dragging) return;
    dragging = false;
    const dx = event.clientX - dragStartMouse.x;
    const dy = event.clientY - dragStartMouse.y;
    const x = dragStartOffset.x + dx;
    const y = dragStartOffset.y + dy;
    await onDrop(x, y);
    node.releasePointerCapture(event.pointerId);
  });
}
