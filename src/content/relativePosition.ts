import { PixelOffset, RelativeOffset } from "../shared/types";

export function calculateRelativeOffset(target: Element, clientX: number, clientY: number): RelativeOffset {
  const rect = target.getBoundingClientRect();
  const xRatio = rect.width === 0 ? 0 : (clientX - rect.left) / rect.width;
  const yRatio = rect.height === 0 ? 0 : (clientY - rect.top) / rect.height;
  return { xRatio: clamp01(xRatio), yRatio: clamp01(yRatio) };
}

export function toViewportPosition(target: Element, relativeOffset: RelativeOffset, pixelOffset: PixelOffset): { x: number; y: number } {
  const rect = target.getBoundingClientRect();
  return {
    x: rect.left + rect.width * relativeOffset.xRatio + pixelOffset.x,
    y: rect.top + rect.height * relativeOffset.yRatio + pixelOffset.y
  };
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}
