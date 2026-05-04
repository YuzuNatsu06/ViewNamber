import { MarkerRecord, UrlSession } from "../shared/types";
import { calculateRelativeOffset } from "./relativePosition";

export function selectorForElement(element: Element): string {
  const path: string[] = [];
  let current: Element | null = element;
  while (current && current !== document.documentElement) {
    if ((current as HTMLElement).id) {
      path.unshift(`#${CSS.escape((current as HTMLElement).id)}`);
      break;
    }
    const parent = current.parentElement;
    if (!parent) break;
    const index = Array.from(parent.children).indexOf(current) + 1;
    path.unshift(`${current.tagName.toLowerCase()}:nth-child(${index})`);
    current = parent;
  }
  return path.join(" > ");
}

export function createMarkerFromClick(session: UrlSession, target: Element, clientX: number, clientY: number): MarkerRecord {
  const rect = target.getBoundingClientRect();
  const relativeOffset = calculateRelativeOffset(target, clientX, clientY);
  const number = session.nextNumber;
  session.nextNumber += 1;

  return {
    id: crypto.randomUUID(),
    number,
    targetSelector: selectorForElement(target),
    anchorRectAtCreate: {
      x: rect.left,
      y: rect.top,
      width: rect.width,
      height: rect.height
    },
    relativeOffset,
    manualPixelOffset: { x: 0, y: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}
