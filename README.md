# gnome-double-right-click-titlebar

GNOME Shell extension adding configurable double right-click titlebar actions with a Libadwaita preferences window modeled after GNOME Tweaks.

## Actions

* **Toggle Shade** (no-op in modern Mutter/Wayland where window shading is unsupported)
* **Toggle Maximize**
* **Toggle Maximize Horizontally**
* **Toggle Maximize Vertically**
* **Minimize**
* **None**
* **Lower**
* **Menu**

## Install

```bash
mkdir -p ~/.local/share/gnome-shell/extensions/gnome-double-right-click-titlebar@fssocrates.github.io
cp -r ./* ~/.local/share/gnome-shell/extensions/gnome-double-right-click-titlebar@fssocrates.github.io/
glib-compile-schemas ~/.local/share/gnome-shell/extensions/gnome-double-right-click-titlebar@fssocrates.github.io/schemas/
```

Log out and log back in on Wayland, then enable and configure:

```bash
gnome-extensions enable gnome-double-right-click-titlebar@fssocrates.github.io
gnome-extensions prefs gnome-double-right-click-titlebar@fssocrates.github.io
```

## Notes

* Client-side decorated (CSD) windows and browsers may intercept right-clicks inside the application before GNOME Shell processes them.
* Adjust **Titlebar Detection Height (px)** and **Double-Click Speed (ms)** in preferences if needed.
