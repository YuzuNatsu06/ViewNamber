import { getState, isAppState, setState } from "../shared/storage";

function getInput<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}

async function init(): Promise<void> {
  const state = await getState();

  const background = getInput<HTMLInputElement>("#background");
  const color = getInput<HTMLInputElement>("#color");
  const borderColor = getInput<HTMLInputElement>("#borderColor");
  const borderWidth = getInput<HTMLInputElement>("#borderWidth");
  const size = getInput<HTMLInputElement>("#size");
  const fontSize = getInput<HTMLInputElement>("#fontSize");
  const borderRadius = getInput<HTMLInputElement>("#borderRadius");
  const zIndex = getInput<HTMLInputElement>("#zIndex");
  const jsonArea = getInput<HTMLTextAreaElement>("#jsonArea");

  background.value = state.settings.theme.background;
  color.value = state.settings.theme.color;
  borderColor.value = state.settings.theme.borderColor;
  borderWidth.value = String(state.settings.theme.borderWidth);
  size.value = String(state.settings.theme.size);
  fontSize.value = String(state.settings.theme.fontSize);
  borderRadius.value = String(state.settings.theme.borderRadius);
  zIndex.value = String(state.settings.theme.zIndex);
  jsonArea.value = JSON.stringify(state, null, 2);

  getInput<HTMLButtonElement>("#saveTheme").addEventListener("click", async () => {
    const latest = await getState();
    latest.settings.theme = {
      background: background.value,
      color: color.value,
      borderColor: borderColor.value,
      borderWidth: Number(borderWidth.value),
      size: Number(size.value),
      fontSize: Number(fontSize.value),
      borderRadius: Number(borderRadius.value),
      zIndex: Number(zIndex.value)
    };
    await setState(latest);
    jsonArea.value = JSON.stringify(latest, null, 2);
    alert("Theme saved.");
  });

  getInput<HTMLButtonElement>("#exportJson").addEventListener("click", async () => {
    const latest = await getState();
    jsonArea.value = JSON.stringify(latest, null, 2);
  });

  getInput<HTMLButtonElement>("#importJson").addEventListener("click", async () => {
    try {
      const parsed = JSON.parse(jsonArea.value);
      if (!isAppState(parsed)) {
        alert("Invalid JSON schema.");
        return;
      }
      await setState(parsed);
      alert("Imported successfully.");
    } catch {
      alert("Invalid JSON format.");
    }
  });
}

void init();
