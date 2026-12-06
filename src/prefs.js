import Adw from "gi://Adw";
import Gtk from "gi://Gtk";
import Gio from "gi://Gio";
import GLib from "gi://GLib";
import {
  ExtensionPreferences,
  gettext as _,
} from "resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js";

import {
  activeLayouts,
  detectLayouts,
  layoutDescription,
} from "./layouts.js";

// Layout names are translated by xkeyboard-config itself
function layoutName(id) {
  const name = layoutDescription(id);
  for (const domain of ["xkeyboard-config-2", "xkeyboard-config"]) {
    const translated = GLib.dgettext(domain, name);
    if (translated !== name) return translated;
  }
  return name;
}

export default class TranscodeAppSearchPreferences extends ExtensionPreferences {
  fillPreferencesWindow(window) {
    const settings = this.getSettings();

    const page = new Adw.PreferencesPage({
      title: _("Transliteration Settings"),
      icon_name: "document-properties-symbolic",
    });

    const transliterationGroup = new Adw.PreferencesGroup({
      title: _("Transliteration Methods"),
      description: _("Enable or disable different transliteration methods"),
    });

    // Cyrillic to Latin
    const cyrillicToLatinSwitch = new Gtk.Switch({
      active: settings.get_boolean("enable-cyrillic-to-latin"),
      valign: Gtk.Align.CENTER,
    });
    settings.bind(
      "enable-cyrillic-to-latin",
      cyrillicToLatinSwitch,
      "active",
      Gio.SettingsBindFlags.DEFAULT,
    );
    const cyrillicToLatinRow = new Adw.ActionRow({
      title: _("Cyrillic to Latin"),
      subtitle: _("Search 'Учеу' to find 'Extensions'"),
      activatable_widget: cyrillicToLatinSwitch,
    });
    cyrillicToLatinRow.add_suffix(cyrillicToLatinSwitch);
    transliterationGroup.add(cyrillicToLatinRow);

    // Latin to Cyrillic
    const latinToCyrillicSwitch = new Gtk.Switch({
      active: settings.get_boolean("enable-latin-to-cyrillic"),
      valign: Gtk.Align.CENTER,
    });
    settings.bind(
      "enable-latin-to-cyrillic",
      latinToCyrillicSwitch,
      "active",
      Gio.SettingsBindFlags.DEFAULT,
    );
    const latinToCyrillicRow = new Adw.ActionRow({
      title: _("Latin to Cyrillic"),
      subtitle: _("Search 'Hfcib' to find 'Расширения'"),
      activatable_widget: latinToCyrillicSwitch,
    });
    latinToCyrillicRow.add_suffix(latinToCyrillicSwitch);
    transliterationGroup.add(latinToCyrillicRow);

    // Phonetic Layout
    const phoneticLayoutSwitch = new Gtk.Switch({
      active: settings.get_boolean("enable-phonetic-layout"),
      valign: Gtk.Align.CENTER,
    });
    settings.bind(
      "enable-phonetic-layout",
      phoneticLayoutSwitch,
      "active",
      Gio.SettingsBindFlags.DEFAULT,
    );
    const phoneticLayoutRow = new Adw.ActionRow({
      title: _("Phonetic Layout"),
      subtitle:
        _("Support phonetic: 'Ras[i' to find 'Расширения' and 'Еьтен' to find 'Extensions'"),
      activatable_widget: phoneticLayoutSwitch,
    });
    phoneticLayoutRow.add_suffix(phoneticLayoutSwitch);
    transliterationGroup.add(phoneticLayoutRow);

    page.add(transliterationGroup);

    // Layouts in use (read-only, follows system input sources)
    const layoutsGroup = new Adw.PreferencesGroup({
      title: _("Keyboard Layouts"),
      description: _(
        "Taken from the system input sources (Settings → Keyboard). If none of them is supported, Russian and Ukrainian are used.",
      ),
    });
    page.add(layoutsGroup);

    const inputSources = new Gio.Settings({
      schema_id: "org.gnome.desktop.input-sources",
    });
    let layoutRows = [];
    const updateLayouts = () => {
      layoutRows.forEach((row) => layoutsGroup.remove(row));
      const layouts = activeLayouts(
        detectLayouts(inputSources),
        settings.get_boolean("enable-phonetic-layout"),
      );
      layoutRows = layouts.map((id) => new Adw.ActionRow({ title: layoutName(id) }));
      layoutRows.forEach((row) => layoutsGroup.add(row));
    };
    updateLayouts();
    const ids = [
      [inputSources, inputSources.connect("changed::sources", updateLayouts)],
      [
        settings,
        settings.connect("changed::enable-phonetic-layout", updateLayouts),
      ],
    ];
    window.connect("close-request", () => {
      ids.forEach(([obj, id]) => obj.disconnect(id));
      return false;
    });

    window.add(page);
  }
}
