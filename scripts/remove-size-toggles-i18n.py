#!/usr/bin/env python3
"""One-off: remove the 3 retired settings toggles (specifyDownload /
enableMinSize / enableMaxSize) from every _locales/*/messages.json and add
the settings_size_blank_hint key. New key is appended at the end; existing
content/format (indent=2, trailing newline) is preserved."""
import json
import os

ROOT = os.path.join(os.path.dirname(__file__), '..', '_locales')

REMOVED_KEYS = ['settings_download_options', 'settings_min_size', 'settings_max_size']

BLANK_HINT = {
    'en': "Leave blank for no limit",
    'zh_CN': "留空表示不限",
    'zh_TW': "留空表示不限",
    'ja': "空欄の場合は制限なし",
    'ko': "비워 두면 제한 없음",
    'de': "Leer lassen = keine Begrenzung",
    'fr': "Laisser vide = aucune limite",
    'es': "Dejar en blanco = sin límite",
    'it': "Lascia vuoto = nessun limite",
    'pt': "Deixe em branco = sem limite",
    'ru': "Пусто = без ограничения",
    'ar': "اتركه فارغًا لعدم فرض حد",
    'hi': "सीमा न रखने के लिए खाली छोड़ें",
    'th': "เว้นว่าง = ไม่จำกัด",
    'nl': "Leeg laten = geen limiet",
}

for locale, hint in BLANK_HINT.items():
    path = os.path.join(ROOT, locale, 'messages.json')
    with open(path, encoding='utf-8') as f:
        catalog = json.load(f)
    removed = [k for k in REMOVED_KEYS if catalog.pop(k, None) is not None]
    catalog['settings_size_blank_hint'] = {'message': hint}
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(catalog, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print(f'{locale}: removed {removed}, added settings_size_blank_hint')
