import Clutter from 'gi://Clutter';
import Meta from 'gi://Meta';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

const RIGHT_BUTTON = 3;

export default class DoubleRightClickTitlebarExtension extends Extension {
    enable() {
        this._settings = this.getSettings();
        this._lastClickTime = 0;
        this._lastWindowId = null;

        this._stageEventId = global.stage.connect('captured-event', (_actor, event) => {
            const type = event.type();
            const isPress = type === Clutter.EventType.BUTTON_PRESS;
            const isRelease = type === Clutter.EventType.BUTTON_RELEASE;

            if (!isPress && !isRelease)
                return Clutter.EVENT_PROPAGATE;

            if (event.get_button() !== RIGHT_BUTTON)
                return Clutter.EVENT_PROPAGATE;

            const action = this._settings.get_string('double-right-click-action');
            if (action === 'none')
                return Clutter.EVENT_PROPAGATE;

            const win = global.display.focus_window;
            if (!win || win.window_type !== Meta.WindowType.NORMAL)
                return Clutter.EVENT_PROPAGATE;

            const frame = win.get_frame_rect();
            const [x, y] = event.get_coords();
            const titlebarHeight = this._settings.get_int('titlebar-height-px');

            const inTitlebar =
                x >= frame.x &&
                x <= frame.x + frame.width &&
                y >= frame.y &&
                y <= frame.y + titlebarHeight;

            if (!inTitlebar)
                return Clutter.EVENT_PROPAGATE;

            // Only count the click once per press
            if (!isPress)
                return Clutter.EVENT_STOP;

            const now = event.get_time();
            const interval = this._settings.get_int('double-click-interval-ms');
            const winId = win.get_id();

            if (winId === this._lastWindowId && now - this._lastClickTime <= interval) {
                this._lastClickTime = 0;
                this._lastWindowId = null;
                this._runAction(win, action, x, y);
                return Clutter.EVENT_STOP;
            }

            this._lastClickTime = now;
            this._lastWindowId = winId;

            // Swallow the first right-click so the window menu does not pop up and toggle off
            return Clutter.EVENT_STOP;
        });
    }

    _runAction(win, action, x, y) {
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

            case 'menu': {
                const mgr = Main.wm._windowMenuManager;
                if (mgr && typeof mgr.showWindowMenuForWindow === 'function') {
                    mgr.showWindowMenuForWindow(win, Meta.WindowMenuType.WM, { x, y });
                }
                break;
            }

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
        if (this._stageEventId) {
            global.stage.disconnect(this._stageEventId);
            this._stageEventId = null;
        }
        this._settings = null;
        this._lastClickTime = 0;
        this._lastWindowId = null;
    }
}
