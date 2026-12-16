# Double Right-Click Titlebar Actions

A lightweight GNOME Shell extension that triggers configurable window actions when you double right-click a window titlebar, while preserving the standard system window menu on a single right-click.

## Features

- **Wayland & CSD Compatible:** Hooks into GNOME Shell's window menu manager so client-side decorated (CSD) and Wayland windows work reliably.
- **Preserves Single Right-Click Menu:** Waits briefly for a second right-click within your configured interval; if none arrives, the standard GNOME window menu opens normally.
- **Smooth Action Timing:** Applies a brief delay before executing the action so window transitions feel natural.
- **Configurable Actions & Timing:** Customize the double right-click action and double-click interval directly from the extension preferences (`prefs.js`) or `gsettings`.

## Supported Actions

- Minimize (`minimize`)
- Toggle Maximize (`toggle-maximize`)
- Toggle Maximize Horizontal (`toggle-maximize-horizontal`)
- Toggle Maximize Vertical (`toggle-maximize-vertical`)
- Lower Window (`lower`)
- Toggle Shade (`toggle-shade`)
- None / Disabled (`none`)

## Compatibility

- GNOME Shell **46 – 51** (Wayland and X11)

## Installation

### From GNOME Extensions (Recommended)
Once approved, install directly from [extensions.gnome.org](https://extensions.gnome.org) or via the **Extension Manager** app.

### Manual Installation from Source

```bash
git clone [https://github.com/FSSocrates/gnome-double-right-click-titlebar.git](https://github.com/FSSocrates/gnome-double-right-click-titlebar.git)
cd gnome-double-right-click-titlebar
glib-compile-schemas schemas
gnome-extensions pack --force --schema=schemas/org.gnome.shell.extensions.gnome-double-right-click-titlebar.gschema.xml .
gnome-extensions install --force gnome-double-right-click-titlebar@fssocrates.github.io.shell-extension.zip
```

Log out and log back in (required on Wayland), then enable the extension:

```bash
gnome-extensions enable gnome-double-right-click-titlebar@fssocrates.github.io
```

## Configuration

Open the preferences window via **Extensions** / **Extension Manager**, or run:

```bash
gnome-extensions prefs gnome-double-right-click-titlebar@fssocrates.github.io
```

### CLI Configuration (`gsettings`)

```bash
# Set action (e.g., minimize, toggle-maximize, lower)
gsettings --schemadir ~/.local/share/gnome-shell/extensions/gnome-double-right-click-titlebar@fssocrates.github.io/schemas \
  set org.gnome.shell.extensions.gnome-double-right-click-titlebar double-right-click-action 'minimize'

# Set double-click detection interval in milliseconds
gsettings --schemadir ~/.local/share/gnome-shell/extensions/gnome-double-right-click-titlebar@fssocrates.github.io/schemas \
  set org.gnome.shell.extensions.gnome-double-right-click-titlebar double-click-interval-ms 400
```

## Notes

- Because single right-clicks wait for the double-click interval before opening the window menu, lowering `double-click-interval-ms` (for example, `250`–`350` ms) makes the single-click menu feel snappier.

## License

See [LICENSE](LICENSE) for details.
