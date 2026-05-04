import { AppState, DEFAULT_STATE, UrlSession } from "./types";

const STORAGE_KEY = "viewnamber_state";

function cloneDefault(): AppState {
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

export async function getState(): Promise<AppState> {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  const state = result[STORAGE_KEY] as AppState | undefined;
  if (!state || state.version !== 1) {
    return cloneDefault();
  }
  return {
    ...cloneDefault(),
    ...state,
    settings: { ...cloneDefault().settings, ...state.settings, theme: { ...cloneDefault().settings.theme, ...state.settings?.theme } },
    sessionsByUrl: state.sessionsByUrl ?? {}
  };
}

export async function setState(state: AppState): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: state });
}

export async function getOrCreateSession(urlKey: string): Promise<{ state: AppState; session: UrlSession }> {
  const state = await getState();
  if (!state.sessionsByUrl[urlKey]) {
    state.sessionsByUrl[urlKey] = { nextNumber: 1, markers: [] };
  }
  return { state, session: state.sessionsByUrl[urlKey] };
}

export function normalizeUrl(url: string): string {
  const parsed = new URL(url);
  return `${parsed.origin}${parsed.pathname}`;
}

export function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const obj = value as AppState;
  return obj.version === 1 && typeof obj.settings === "object" && typeof obj.sessionsByUrl === "object";
}
