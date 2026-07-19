// OSC 52 clipboard support for the terminals. Apps like Claude Code, tmux, vim
// and neovim write to the system clipboard by emitting an OSC 52 escape; without
// a handler xterm.js silently drops it. The ClipboardAddon wires OSC 52 to a
// provider — we back it with Tauri's clipboard plugin (a native backend write,
// which avoids the webview's user-gesture requirement on navigator.clipboard).

import { Base64, ClipboardAddon, type IClipboardProvider } from "@xterm/addon-clipboard";
import { readText, writeText } from "@tauri-apps/plugin-clipboard-manager";

const tauriProvider: IClipboardProvider = {
  async readText(): Promise<string> {
    try {
      return (await readText()) ?? "";
    } catch {
      return "";
    }
  },
  async writeText(_selection, text): Promise<void> {
    try {
      await writeText(text);
    } catch {
      /* ignore — clipboard may be unavailable */
    }
  },
};

/** A ClipboardAddon that reads/writes the OS clipboard via the Tauri plugin. */
export function makeClipboardAddon(): ClipboardAddon {
  return new ClipboardAddon(new Base64(), tauriProvider);
}
