export type UrlKey = string;

export interface MarkerTheme {
  background: string;
  color: string;
  borderColor: string;
  borderWidth: number;
  size: number;
  fontSize: number;
  borderRadius: number;
  zIndex: number;
}

export interface Settings {
  enabled: boolean;
  theme: MarkerTheme;
}

export interface RelativeOffset {
  xRatio: number;
  yRatio: number;
}

export interface PixelOffset {
  x: number;
  y: number;
}

export interface MarkerRecord {
  id: string;
  number: number;
  targetSelector: string;
  anchorRectAtCreate: { x: number; y: number; width: number; height: number };
  relativeOffset: RelativeOffset;
  manualPixelOffset: PixelOffset;
  createdAt: number;
  updatedAt: number;
}

export interface UrlSession {
  nextNumber: number;
  markers: MarkerRecord[];
}

export interface AppState {
  version: 1;
  settings: Settings;
  sessionsByUrl: Record<UrlKey, UrlSession>;
}

export const DEFAULT_STATE: AppState = {
  version: 1,
  settings: {
    enabled: true,
    theme: {
      background: "#0b5fff",
      color: "#ffffff",
      borderColor: "#ffffff",
      borderWidth: 2,
      size: 30,
      fontSize: 14,
      borderRadius: 999,
      zIndex: 2147483647
    }
  },
  sessionsByUrl: {}
};
