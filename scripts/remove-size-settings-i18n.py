#!/usr/bin/env python3
"""One-off: drop the 7 i18n keys orphaned by removing the min/max size
groups from the Settings modal (size filtering lives only in the toolbar).
Existing content/format (indent=2, trailing newline) is preserved."""
import json
import os

ROOT = os.path.join(os.path.dirname(__file__), '..', '_locales')

REMOVED_KEYS = [
    'settings_min_size_desc',
    'settings_max_size_desc',
    'settings_width_gte',
    'settings_height_gte',
    'settings_width_lte',
    'settings_height_lte',
    'settings_size_blank_hint',
]

for locale in sorted(os.listdir(ROOT)):
    path = os.path.join(ROOT, locale, 'messages.json')
    if not os.path.isfile(path):
        continue
    with open(path, encoding='utf-8') as f:
        catalog = json.load(f)
    removed = [k for k in REMOVED_KEYS if catalog.pop(k, None) is not None]
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(catalog, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print(f'{locale}: removed {len(removed)} keys')
