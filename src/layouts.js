import Gio from "gi://Gio";

// Supported Cyrillic keyboard layouts, keyed by GNOME input source id
// ("layout" or "layout+variant"): [English name, key pairs].
// English names are the xkeyboard-config descriptions (translated by the system).
// Key pairs: "<Cyrillic letter><key on the US layout>", separated by spaces.
// A letter may appear twice if it is on two keys (the first one is used for
// Cyrillic -> Latin). Generated from xkeyboard-config: unshifted letters, plus
// shifted letters on non-letter keys (e.g. "ё" on Shift+3 in Russian phonetic).
const LAYOUTS = {
  "ru+ab": [
    "Abkhazian (Russia)",
    "аf б, вd гu дl еt ж; зp иb кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi ыs ьm әo",
  ],
  "az+cyrillic": [
    "Azerbaijani (Cyrillic)",
    "аf б, вd гu дl еt ж; зp иb кr лk мv нy оj пg рh сc тn уe фa х[ чx шi ыs јq ғm ҝ' үw ҹ] һo әz ө.",
  ],
  "ru+bak": [
    "Bashkirian",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ғ4 ң\\ ү= һ8 ә` ө2",
  ],
  "by": [
    "Belarusian",
    "аf б, вd гu дl еt ж; зp йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi ыs ьm э' ю. яz ё` іb ўo",
  ],
  "by+intl": [
    "Belarusian (intl.)",
    "аf б, вd гu дl еt ж; зp йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi ыs ьm э' ю. яz ё` іb ўo",
  ],
  "by+legacy": [
    "Belarusian (legacy)",
    "аf б, вd гu дl еt ж; зp йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi ыs ьm э' ю. яz ё` іb ўo",
  ],
  "by+phonetic": [
    "Belarusian (phonetic)",
    "аa бb вw гg дd еe жv зz йj кk лl мm нn оo пp рr сs тt уu фf хh цc ч= ш[ ъ% ыy ьx э\\ ю` яq ё# іi ў]",
  ],
  "bg": [
    "Bulgarian",
    "аd б/ вl гh дo еe жg зp иr йx кu л. м; нk оf пm р, сi тj уw фb хn ц[ ч' шt щy ъc ьa эv юz яs",
  ],
  "bg+bas_phonetic": [
    "Bulgarian (new phonetic)",
    "аa бb вv гg дd еe жx зz иi йj кk лl мm нn оo пp рr сs тt уu фf хh цc чq шw щ] ъy ь\\ ю` я[",
  ],
  "bg+bekl": [
    "Bulgarian (enhanced)",
    "аd б/ вl гh дo еe жg зp иr йx кu л. м; нk оf пm р, сi тj уw фb хn ц[ ч' шt щy ъc ьa юz яs",
  ],
  "bg+phonetic": [
    "Bulgarian (traditional phonetic)",
    "аa бb вw гg дd еe жv зz иi йj кk лl мm нn оo пp рr сs тt уu фf хh цc ч` ш[ щ] ъy ьx ю\\ яq",
  ],
  "ru+cv": [
    "Chuvash",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё`",
  ],
  "ru+xal": [
    "Kalmyk",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz җ9 ң6 ү3 һ8 ә4 ө7",
  ],
  "kz": [
    "Kazakh",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz і3 ғ5 қ0 ң4 ү8 ұ9 һ= ә2 ө-",
  ],
  "kz+ext": [
    "Kazakh (extended)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё` і3 ғ5 қ0 ң4 ү8 ұ9 һ= ә2 ө-",
  ],
  "kz+kazrus": [
    "Kazakh (with Russian)",
    "аf б, гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe х[ шi ыs ю. яz ё` іx ғo қd ңw үm ұ] ә' өa",
  ],
  "ru+kom": [
    "Komi",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё`",
  ],
  "kg": [
    "Kyrgyz",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё` ң= ү\\ ө-",
  ],
  "kg+phonetic": [
    "Kyrgyz (phonetic)",
    "аa бb вv гg дd еe жc зz иi йj кk лl мm нn оo пp рr сs тt уu фf хx ц, ч[ ш] щ. ъ\\ ыy ь' э; ю= я- ё` ңh үw өq",
  ],
  "mk": [
    "Macedonian",
    "аa бb вv гg дd еe ж\\ зz иi кk лl мm нn оo пp рr сs тt уu фf хh цc ч; ш[ ѓ] ѕy јj љq њw ќ' џx",
  ],
  "mk+nodeadkeys": [
    "Macedonian (no dead keys)",
    "аa бb вv гg дd еe ж\\ зz иi кk лl мm нn оo пp рr сs тt уu фf хh цc ч; ш[ ѓ] ѕy јj љq њw ќ' џx",
  ],
  "ru+chm": [
    "Mari",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё`",
  ],
  "mn": [
    "Mongolian",
    "аg бd в. гu д; е- жr зp иn йa к[ лl мb нy оk п' рj сv тm уe фq хh цw чx шi щ= ъ] ыs ь, эt ю/ яz ёc үo өf",
  ],
  "me+cyrillic": [
    "Montenegrin (Cyrillic)",
    "аa бb вv гg дd еe жz ж\\ зy иi кk лl мm нn оo пp рr сs тt уu фf хh цc ч; ш[ ђ] јj љq њw ћ' џx",
  ],
  "me+cyrillicalternatequotes": [
    "Montenegrin (Cyrillic, with guillemets)",
    "аa бb вv гg дd еe жz ж\\ зy иi кk лl мm нn оo пp рr сs тt уu фf хh цc ч; ш[ ђ] јj љq њw ћ' џx",
  ],
  "me+cyrillicyz": [
    "Montenegrin (Cyrillic, ZE and ZHE swapped)",
    "аa бb вv гg дd еe жy ж\\ зz иi кk лl мm нn оo пp рr сs тt уu фf хh цc ч; ш[ ђ] јj љq њw ћ' џx",
  ],
  "ge+os": [
    "Ossetian (Georgia)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э` ю. яz",
  ],
  "ru+os_legacy": [
    "Ossetian (legacy)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э` ю. яz",
  ],
  "ru+os_winkeys": [
    "Ossetian (Windows)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э` ю. яz",
  ],
  "rs+rue": [
    "Pannonian Rusyn",
    "аa бb вv г' дd еe ж\\ зy иi йj кk лl мm нn оo пp рr сs тt уu фf хh цc ч; ш[ щ] ь` юz яq єw їx ґg",
  ],
  "br+rus": [
    "Russian (Brazil, phonetic)",
    "аa бb вv гg дd еe жw зz иi йj кk лl мm нn оo пp рr сs тt уu фf хh цc ч; шx ыy ьq",
  ],
  "by+ru": [
    "Russian (Belarus)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё`",
  ],
  "cz+rus": [
    "Russian (Czechia, phonetic)",
    "аa бb вv гg дd еe ж6 зz иi йj кk лl мm нn оo пp рr сs тt уu фf хh цc ч4 ш3 щ5 ъ2 ыy ь; э[ юw яx ё`",
  ],
  "de+ru": [
    "Russian (Germany, phonetic)",
    "аa бb вw гg дd еe жx зy иi йj кk лl мm нn оo пp рr сs тt уu фf хh цc ч; ш[ щ] ъ= ыz ьv э' ю\\ яq ё`",
  ],
  "kz+ruskaz": [
    "Russian (Kazakhstan, with Kazakh)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё`",
  ],
  "pl+ru_phonetic_dvorak": [
    "Russian (Poland, phonetic Dvorak)",
    "аa бn в, в. гu дh еd з/ иg йc кv лp мm нl оs пr рo с; тk уf фy хj цi щb ыt яx",
  ],
  "ru": [
    "Russian",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё`",
  ],
  "ru+dos": [
    "Russian (DOS)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё/",
  ],
  "ru+legacy": [
    "Russian (legacy)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё`",
  ],
  "ru+mac": [
    "Russian (Macintosh)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё\\",
  ],
  "ru+phonetic": [
    "Russian (phonetic)",
    "аa бb вw гg дd еe жv зz иi йj кk лl мm нn оo пp рr сs тt уu фf хh цc ч= ш[ щ] ъ% ыy ьx э\\ ю` яq ё#",
  ],
  "ru+phonetic_YAZHERTY": [
    "Russian (phonetic, YAZHERTY)",
    "аa бb вv гg дd еe жw зz иi йj кk лl мm нn оo пp рr сs тt уu фf хx цc чh ш[ щ] ъ% ыy ь= э\\ ю` яq ё#",
  ],
  "ru+phonetic_azerty": [
    "Russian (phonetic, AZERTY)",
    "аq бb вz гg дd еe жv зw иi йj кk лl м; нn оo пp рr сs тt уu фf хh цc ч= ш[ щ] ыy ьx э\\ ю` яa",
  ],
  "ru+phonetic_dvorak": [
    "Russian (phonetic, Dvorak)",
    "аa бn в, гu дh еd ж. з/ иg йc кv лp мm нl оs пr рo с; тk уf фy хj цi ч] ш- щ= ъ% ыt ьb э\\ ю` яx ё#",
  ],
  "ru+phonetic_winkeys": [
    "Russian (phonetic, Windows)",
    "аa бb вw гg дd еe жv зz иi йj кk лl мm нn оo пp рr сs тt уu фf хx цc чh ш[ щ] ъ% ыy ь= э\\ ю` яq ё#",
  ],
  "ru+ruchey_ru": [
    "Russian (engineering, RU)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё`",
  ],
  "ru+typewriter": [
    "Russian (typewriter)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё/",
  ],
  "ru+typewriter-legacy": [
    "Russian (typewriter, legacy)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё/",
  ],
  "se+rus": [
    "Russian (Sweden, phonetic)",
    "аa бb вw гg дd еe жv зz иi йj кk лl мm нn оo пp рr сs тt уu фf хh цc ч< ш; щ' ъ= ыy ьx э[ ю\\ яq ё`",
  ],
  "us+rus": [
    "Russian (US, phonetic)",
    "аa бb вw гg дd еe жv зz иi йj кk лl мm нn оo пp рr сs тt уu фf хh цc ч; ш[ щ] ъ= ыy ьx э\\ ю' яq ё`",
  ],
  "rs": [
    "Serbian",
    "аa бb вv гg дd еe жz ж\\ зy иi кk лl мm нn оo пp рr сs тt уu фf хh цc ч; ш[ ђ] јj љq њw ћ' џx",
  ],
  "rs+alternatequotes": [
    "Serbian (Cyrillic, with guillemets)",
    "аa бb вv гg дd еe жz ж\\ зy иi кk лl мm нn оo пp рr сs тt уu фf хh цc ч; ш[ ђ] јj љq њw ћ' џx",
  ],
  "rs+yz": [
    "Serbian (Cyrillic, ZE and ZHE swapped)",
    "аa бb вv гg дd еe жy ж\\ зz иi кk лl мm нn оo пp рr сs тt уu фf хh цc ч; ш[ ђ] јj љq њw ћ' џx",
  ],
  "ru+srp": [
    "Serbian (Russia)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё`",
  ],
  "tj": [
    "Tajik",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ чx шi ъ] э' ю. яz ё` ғ- қw ҳo ҷs ӣm ӯ=",
  ],
  "tj+legacy": [
    "Tajik (legacy)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё`",
  ],
  "ru+tt": [
    "Tatar",
    "аf б, вd гu дl еt зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ чx шi ыs э' ю. яz җm ң; ү] һ` әo өw",
  ],
  "ru+udm": [
    "Udmurt",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё`",
  ],
  "ua": [
    "Ukrainian",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ьm ю. яz є' іs ї] ґ\\",
  ],
  "ua+homophonic": [
    "Ukrainian (homophonic)",
    "аa бb вv гh дd еe ж' зz иy йj кk лl мm нn оo пp рr сs тt уu фf хx цc ч; шw щ] ь\\ ю[ яq є- іi ї= ґg",
  ],
  "ua+legacy": [
    "Ukrainian (legacy)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ьm ю. яz є' іs ї] ґ\\",
  ],
  "ua+macOS": [
    "Ukrainian (macOS)",
    "аf б, вd гu дl еt ж; зp иs йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ьm ю. яz є' іb ї] ґ\\",
  ],
  "ua+phonetic": [
    "Ukrainian (phonetic)",
    "аa бb вw гg дd еe жv зz иy йj кk лl мm нn оo пp рr сs тt уu фf хh цc ч' ш[ щ] ьx ю\\ яq є. іi ї, ґ;",
  ],
  "ua+typewriter": [
    "Ukrainian (typewriter)",
    "аf б, вd гu дl еt ж; зp иs йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ьm ю. яz є' іb ї/ ґ]",
  ],
  "ua+winkeys": [
    "Ukrainian (Windows)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ьm ю. яz є' іs ї] ґ\\",
  ],
  "ua+winkeysenhanced": [
    "Ukrainian (Windows Enhanced)",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ьm ю. яz є' іs ї] ґ<",
  ],
  "uz": [
    "Uzbek",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi ъ] ьm э' ю. яz ё` ўo ғ- қs ҳ=",
  ],
  "ru+sah": [
    "Yakut",
    "аf б, вd гu дl еt ж; зp иb йq кr лk мv нy оj пg рh сc тn уe фa х[ цw чx шi щo ъ] ыs ьm э' ю. яz ё`",
  ],
};

export const SUPPORTED_LAYOUTS = Object.keys(LAYOUTS);

// English name of a layout (xkeyboard-config description)
export function layoutDescription(id) {
  return LAYOUTS[id]?.[0] ?? id;
}

// Used when no supported layout is configured in the system
export const FALLBACK_LAYOUTS = ["ru", "ua"];

// Always used when the "phonetic" option is on (original behaviour)
export const DEFAULT_PHONETIC_LAYOUT = "ru+phonetic";

export function isPhonetic(id) {
  return /phonetic|homophonic/i.test(LAYOUTS[id]?.[0] ?? id);
}

const cache = new Map();

// Returns { toLatin, toCyrillic } maps for a layout id
export function getLayoutMaps(id) {
  if (!cache.has(id)) {
    const toLatin = new Map();
    const toCyrillic = new Map();
    for (const pair of LAYOUTS[id][1].split(" ")) {
      const [cyr, lat] = [...pair];
      if (!toLatin.has(cyr)) toLatin.set(cyr, lat);
      toCyrillic.set(lat, cyr);
    }
    cache.set(id, { toLatin, toCyrillic });
  }
  return cache.get(id);
}

// Maps an input source id to a supported layout id, or null
function resolveLayout(id) {
  if (id in LAYOUTS) return id;
  const [layout, variant = ""] = id.split("+");
  // Latin variants (e.g. "rs+latin") have no Cyrillic letters
  if (variant.includes("latin")) return null;
  if (variant.includes("phonetic") && `${layout}+phonetic` in LAYOUTS)
    return `${layout}+phonetic`;
  return layout in LAYOUTS ? layout : null;
}

// Supported layouts found among the system keyboard input sources
export function detectLayouts(inputSourcesSettings) {
  const settings =
    inputSourcesSettings ??
    new Gio.Settings({ schema_id: "org.gnome.desktop.input-sources" });
  const found = new Set();
  for (const [type, id] of settings.get_value("sources").deepUnpack()) {
    if (type !== "xkb") continue;
    const layout = resolveLayout(id);
    if (layout) found.add(layout);
  }
  return [...found];
}

// Layouts to use for transliteration, according to extension settings
export function activeLayouts(detected, phoneticEnabled) {
  const layouts = detected.length > 0 ? [...detected] : [...FALLBACK_LAYOUTS];
  if (phoneticEnabled && !layouts.includes(DEFAULT_PHONETIC_LAYOUT))
    layouts.push(DEFAULT_PHONETIC_LAYOUT);
  return phoneticEnabled ? layouts : layouts.filter((id) => !isPhonetic(id));
}
