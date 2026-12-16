import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk';
import { ExtensionPreferences } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

const ACTIONS = [
    { id: 'toggle-shade', label: 'Toggle Shade' },
    { id: 'toggle-maximize', label: 'Toggle Maximize' },
    { id: 'toggle-maximize-horizontal', label: 'Toggle Maximize Horizontally' },
    { id: 'toggle-maximize-vertical', label: 'Toggle Maximize Vertically' },
    { id: 'minimize', label: 'Minimize' },
    { id: 'none', label: 'None' },
    { id: 'lower', label: 'Lower' },
    { id: 'menu', label: 'Menu' },
];

export default class DoubleRightClickTitlebarPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        const page = new Adw.PreferencesPage({
            title: 'Titlebar',
            icon_name: 'preferences-desktop-display-symbolic',
        });
        window.add(page);

        const group = new Adw.PreferencesGroup({
            title: 'Double Right-Click',
            description: 'Configure actions and detection for double right-clicking a titlebar.',
        });
        page.add(group);

        const model = new Gtk.StringList();
        for (const item of ACTIONS)
            model.append(item.label);

        const actionRow = new Adw.ComboRow({
            title: 'Double Right-Click Action',
            model,
        });

        const currentId = settings.get_string('double-right-click-action');
        const currentIndex = Math.max(
            0,
            ACTIONS.findIndex(item => item.id === currentId)
        );
        actionRow.selected = currentIndex;

        actionRow.connect('notify::selected', () => {
            const chosen = ACTIONS[actionRow.selected];
            if (chosen)
                settings.set_string('double-right-click-action', chosen.id);
        });

        group.add(actionRow);

        const intervalRow = new Adw.SpinRow({
            title: 'Double-Click Speed (ms)',
            subtitle: 'Maximum delay between right-clicks (150–800 ms)',
            adjustment: new Gtk.Adjustment({
                lower: 150,
                upper: 800,
                step_increment: 25,
                page_increment: 50,
                value: settings.get_int('double-click-interval-ms'),
            }),
        });
        settings.bind(
            'double-click-interval-ms',
            intervalRow,
            'value',
            Gio.SettingsBindFlags.DEFAULT
        );
        group.add(intervalRow);

        const heightRow = new Adw.SpinRow({
            title: 'Titlebar Detection Height (px)',
            subtitle: 'Top frame region treated as the titlebar (20–120 px)',
            adjustment: new Gtk.Adjustment({
                lower: 20,
                upper: 120,
                step_increment: 2,
                page_increment: 10,
                value: settings.get_int('titlebar-height-px'),
            }),
        });
        settings.bind(
            'titlebar-height-px',
            heightRow,
            'value',
            Gio.SettingsBindFlags.DEFAULT
        );
        group.add(heightRow);
    }
}
