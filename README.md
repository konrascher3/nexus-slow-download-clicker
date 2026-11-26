# Nexus Mods Slow Download Auto-Click (unofficial)

A small userscript that clicks **"Slow download"** on Nexus Mods file pages for
you and then **closes the tab automatically**. Built for modlist installers
like Wabbajack, which open one download page per mod in your browser.

> Not affiliated with or endorsed by Nexus Mods. See the [disclaimer](#disclaimer).

## Why this instead of an autoclicker?

Screen-based autoclickers take over your mouse and need the page visible and in
the foreground. This script runs **inside the page**:

- **Works in the background.** No screen capture, no mouse movement, no image
  templates. You can keep using your computer while a modlist downloads.
- **Closes tabs automatically.** After the click, the tab closes itself, so you
  don't end up with hundreds of finished Nexus tabs.
- **Not tied to screen size or scaling.** It finds the button by its text, so
  resolution, DPI scaling and zoom don't matter.
- **Tiny and readable.** One file, no dependencies, no network requests.

## Install

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/).
2. Open the script and confirm the installation:
   **[nexus-slow-download.user.js](https://raw.githubusercontent.com/konrascher3/nexus-slow-download-clicker/master/nexus-slow-download.user.js)**
3. Tampermonkey updates it automatically when a new version is published.

On recent Chromium-based browsers (Chrome, Brave, Edge) you may also need to
enable **"Allow User Scripts"** in the extension's details page
(`chrome://extensions`, `brave://extensions`, ...). If the script does not run,
check this first.

## Required browser setting

Turn off the "ask where to save each file" option, otherwise the browser opens
a save dialog for every download and the downloads stall:

- Brave / Chrome: `Settings > Downloads > Ask where to save each file before downloading` -> **off**

## Usage

Just start your installer (for example Wabbajack) and let it open the Nexus
pages. On every file page (URL contains `file_id=`), the script waits for the
"Slow download" button, clicks it once, and closes the tab after a short delay.

## Settings

Edit the `CONFIG` block at the top of the script (Tampermonkey dashboard ->
script -> editor):

| Option | Default | Meaning |
| --- | --- | --- |
| `closeTab` | `true` | Close the tab after clicking |
| `closeDelayMs` | `8000` | Wait before closing. Increase it if downloads get cut off |
| `maxWaitMs` | `60000` | Give up after this long if no button appears |

## Troubleshooting

Open the browser console (F12) and look for lines starting with
`[NexusAutoClick]`. The script reports what it sees, e.g. "No element with
exactly this text found yet." If Nexus changes the button label or layout, open
an issue and include the button's HTML (right click -> Inspect -> Copy outerHTML).

## Known limitations

- Tested only with **Brave on Windows 11** and Wabbajack-style file pages.
  Other browsers and Vortex flows are untested.
- Browsers slow down timers in tabs that are hidden or minimized. A window
  behind other windows or on a second monitor should be fine; a minimized
  window may react slowly.
- If a tab closes before the download has started, increase `closeDelayMs`.
- Only the free "Slow download" button is handled.

## Disclaimer

Nexus Mods' terms of service prohibit automated downloading without
permission, and accounts that violate them can be suspended. This script
automates exactly one click per page. **Use it at your own risk.** The author
accepts no responsibility for any consequences. This project is not affiliated
with Nexus Mods.

## License

[MIT](LICENSE)