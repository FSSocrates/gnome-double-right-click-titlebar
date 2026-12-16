import GLib from 'gi://GLib';
import Meta from 'gi://Meta';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

const ACTION_DELAY_MS = 150;

export default class DoubleRightClickTitlebarExtension extends Extension {
    enable() {
        this._settings = this.getSettings();
        this._origShowMenu = null;
        this._pendingTimerId = null;
        this._pendingWindowId = null;
        this._actionTimerId = null;

        const mgr = Main.wm._windowMenuManager;
        if (!mgr || typeof mgr.showWindowMenuForWindow !== 'function') {
            console.log('[drc-titlebar] showWindowMenuForWindow not available');
            return;
        }

        const ext = this;
        this._origShowMenu = mgr.showWindowMenuForWindow;

        mgr.showWindowMenuForWindow = function (win, menuType, rect) {
            const action = ext._settings.get_string('double-right-click-action');
            if (action === 'none' || !win || win.window_type !== Meta.WindowType.NORMAL) {
                return ext._origShowMenu.call(this, win, menuType, rect);
            }

            if (menuType !== Meta.WindowMenuType.WM) {
                return ext._origShowMenu.call(this, win, menuType, rect);
            }

            const winId = win.get_id();
            const managerRef = this;

            // Second right-click on the same window before the wait timer expires
            if (ext._pendingTimerId !== null && ext._pendingWindowId === winId) {
                ext._clearPendingTimer();
                ext._scheduleAction(win, action);
                return;
            }

            // If a timer was already running for another window, clear it first
            if (ext._pendingTimerId !== null) {
                ext._flushPendingMenu();
            }

            const intervalMs = Math.max(50, ext._settings.get_int('double-click-interval-ms'));
            ext._pendingWindowId = winId;

            ext._pendingTimerId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, intervalMs, () => {
                ext._pendingTimerId = null;
                ext._pendingWindowId = null;

                if (managerRef && ext._origShowMenu) {
                    ext._origShowMenu.call(managerRef, win, menuType, rect);
                }
                return GLib.SOURCE_REMOVE;
            });
        };
    }

    _scheduleAction(win, action) {
        this._clearActionTimer();
        this._actionTimerId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, ACTION_DELAY_MS, () => {
            this._actionTimerId = null;
            this._runAction(win, action);
            return GLib.SOURCE_REMOVE;
        });
    }

    _clearActionTimer() {
        if (this._actionTimerId !== null) {
            GLib.source_remove(this._actionTimerId);
            this._actionTimerId = null;
        }
    }

    _clearPendingTimer() {
        if (this._pendingTimerId !== null) {
            GLib.source_remove(this._pendingTimerId);
            this._pendingTimerId = null;
        }
        this._pendingWindowId = null;
    }

    _flushPendingMenu() {
        this._clearPendingTimer();
    }

    _runAction(win, action) {
        switch (action) {
            case 'minimize':
                if (win.can_minimize())
                    win.minimize();
                break;
            case 'lower':
                win.lower();
                break;
            case 'toggle-maximize':
                if (win.is_maximized()) {
                    if (typeof win.unmaximize === 'function')
                        win.unmaximize();
                } else if (win.can_maximize()) {
                    if (typeof win.maximize === 'function')
                        win.maximize();
                }
                break;
            case 'toggle-maximize-horizontal':
                this._toggleDirectionalMaximize(win, 'horizontal');
                break;
            case 'toggle-maximize-vertical':
                this._toggleDirectionalMaximize(win, 'vertical');
                break;
            case 'toggle-shade':
                if (typeof win.shade === 'function' && typeof win.unshade === 'function') {
                    if (win.shaded)
                        win.unshade();
                    else
                        win.shade();
                }
                break;
            case 'menu':
            case 'none':
            default:
                break;
        }
    }

    _toggleDirectionalMaximize(win, axis) {
        const isHoriz = Boolean(win.maximized_horizontally);
        const isVert = Boolean(win.maximized_vertically);
        const flag =
            axis === 'horizontal'
                ? Meta.MaximizeFlags.HORIZONTAL
                : Meta.MaximizeFlags.VERTICAL;
        const currentlyActive = axis === 'horizontal' ? isHoriz : isVert;

        if (currentlyActive) {
            if (typeof win.set_unmaximize_flags === 'function') {
                win.set_unmaximize_flags(flag);
                win.unmaximize();
            }
        } else if (typeof win.set_maximize_flags === 'function') {
            win.set_maximize_flags(flag);
            win.maximize();
        }
    }

    disable() {
        this._clearPendingTimer();
        this._clearActionTimer();

        const mgr = Main.wm._windowMenuManager;
        if (mgr && this._origShowMenu) {
            mgr.showWindowMenuForWindow = this._origShowMenu;
            this._origShowMenu = null;
        }
        this._settings = null;
    }
}
