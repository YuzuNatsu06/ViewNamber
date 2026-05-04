import { getOrCreateSession, getState, normalizeUrl, setState } from "../shared/storage";

async function init(): Promise<void> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const href = tab?.url ?? "https://example.com/";
  const key = normalizeUrl(href);

  const state = await getState();
  const { session } = await getOrCreateSession(key);

  const enabled = document.querySelector<HTMLInputElement>("#enabled");
  const urlKey = document.querySelector<HTMLElement>("#urlKey");
  const next = document.querySelector<HTMLElement>("#next");
  const count = document.querySelector<HTMLElement>("#count");
  const openOptions = document.querySelector<HTMLButtonElement>("#openOptions");
  if (!enabled || !urlKey || !next || !count || !openOptions) return;

  enabled.checked = state.settings.enabled;
  urlKey.textContent = key;
  next.textContent = String(session.nextNumber);
  count.textContent = String(session.markers.length);

  enabled.addEventListener("change", async () => {
    const latest = await getState();
    latest.settings.enabled = enabled.checked;
    await setState(latest);
  });

  openOptions.addEventListener("click", () => chrome.runtime.openOptionsPage());
}

void init();
