import Gio from "gi://Gio";
import Shell from "gi://Shell";
import * as AppDisplay from "resource:///org/gnome/shell/ui/appDisplay.js";
import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";

import {
  activeLayouts,
  detectLayouts,
  getLayoutMaps,
  isPhonetic,
} from "./layouts.js";

function transcode(source, transcodeCharMap) {
  return [...source.toLowerCase()]
    .map((char) => transcodeCharMap.get(char) ?? char)
    .join("");
}

let originalGetInitialResultSet = null;

export default class TranscodeAppSearchExtension extends Extension {
  enable() {
    if (originalGetInitialResultSet !== null) return;

    this._settings = this.getSettings();
    const settings = this._settings;

    // Layouts are taken from the system keyboard input sources
    this._inputSources = new Gio.Settings({
      schema_id: "org.gnome.desktop.input-sources",
    });
    let detected = detectLayouts(this._inputSources);
    this._inputSourcesChangedId = this._inputSources.connect(
      "changed::sources",
      () => {
        detected = detectLayouts(this._inputSources);
      },
    );

    originalGetInitialResultSet =
      AppDisplay.AppSearchProvider.prototype.getInitialResultSet;
    const original = originalGetInitialResultSet;

    AppDisplay.AppSearchProvider.prototype.getInitialResultSet =
      async function (terms, cancellable) {
        // Original GNOME search (also waits for parental controls init)
        const origResults = await original.call(this, terms, cancellable);
        const results = Array.isArray(origResults) ? origResults : [];

        if (cancellable?.is_cancelled()) return results;

        const query = terms.join(" ");
        const cyrillicToLatin = settings.get_boolean("enable-cyrillic-to-latin");
        const latinToCyrillic = settings.get_boolean("enable-latin-to-cyrillic");
        const phonetic = settings.get_boolean("enable-phonetic-layout");

        // Unique transcoded queries that differ from the original one
        const queries = new Set();
        for (const id of activeLayouts(detected, phonetic)) {
          const { toLatin, toCyrillic } = getLayoutMaps(id);
          // Phonetic layouts are controlled by their own switch only
          const isPhoneticLayout = isPhonetic(id);
          if (cyrillicToLatin || isPhoneticLayout)
            queries.add(transcode(query, toLatin));
          if (latinToCyrillic || isPhoneticLayout)
            queries.add(transcode(query, toCyrillic));
        }
        queries.delete(query.toLowerCase());

        const usage = Shell.AppUsage.get_default();
        const appSys = this._appSys ?? Shell.AppSystem.get_default();
        const parental = this._parentalControlsManager;
        const extraResults = [];

        for (const q of queries) {
          for (const group of Shell.AppSystem.search(q) ?? []) {
            const validApps = group.filter((appID) => {
              const app = appSys.lookup_app(appID);
              return (
                app &&
                app.app_info.should_show() &&
                (!parental || parental.shouldShowApp(app.app_info))
              );
            });
            extraResults.push(...validApps.sort((a, b) => usage.compare(a, b)));
          }
        }

        return [...new Set([...results, ...extraResults])];
      };
  }

  disable() {
    if (originalGetInitialResultSet !== null) {
      AppDisplay.AppSearchProvider.prototype.getInitialResultSet =
        originalGetInitialResultSet;
      originalGetInitialResultSet = null;
    }
    if (this._inputSources) {
      this._inputSources.disconnect(this._inputSourcesChangedId);
      this._inputSources = null;
    }
    this._settings = null;
  }
}
