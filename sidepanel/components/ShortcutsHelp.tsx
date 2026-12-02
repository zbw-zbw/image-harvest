// Keyboard shortcut cheat sheet. Lazy-loaded by message.ts (`?`) and the
// settings "View shortcuts" button, so the table markup and copy never land
// in the first-paint bundle. Self-mounted rather than store-driven: nothing
// else needs to read its state, and it must stay out of the main chunk.
import { render } from 'preact';
import { t } from '../../shared/i18n';

const HOST_ID = 'shortcuts-help-host';

let keyHandler: ((e: KeyboardEvent) => void) | null = null;

export function openShortcutsHelp(): void {
  // A second `?` (or the settings button) toggles it closed.
  if (keyHandler) {
    closeShortcutsHelp();
    return;
  }
  const host = document.createElement('div');
  host.id = HOST_ID;
  document.body.appendChild(host);

  // Capture phase + stopPropagation so message.ts doesn't also treat this
  // Escape as "clear page highlights".
  keyHandler = (e: KeyboardEvent) => {
    if (e.key === 'Escape' || e.key === '?') {
      e.stopPropagation();
      closeShortcutsHelp();
    }
  };
  document.addEventListener('keydown', keyHandler, true);
  render(<ShortcutsHelp onClose={closeShortcutsHelp} />, host);
}

function closeShortcutsHelp(): void {
  if (keyHandler) document.removeEventListener('keydown', keyHandler, true);
  keyHandler = null;
  const host = document.getElementById(HOST_ID);
  if (!host) return;
  render(null, host);
  host.remove();
}

// [key cap, i18n key for the description]
const ROWS: Array<[string, string]> = [
  ['J / K', 'shortcuts_jk'],
  ['Space', 'shortcuts_space'],
  ['Enter', 'shortcuts_enter'],
  ['Ctrl/⌘ A', 'shortcuts_select_all'],
  ['/', 'shortcuts_search'],
  ['Esc', 'shortcuts_esc'],
  ['?', 'shortcuts_help'],
];

function ShortcutsHelp({ onClose }: { onClose: () => void }) {
  return (
    <div class="modal" role="dialog" aria-label={t('shortcuts_title')}>
      <div class="modal-overlay" onClick={onClose} />
      <div class="modal-content shortcuts-help-content">
        <button
          class="icon-btn confirm-dialog-close-btn"
          title={t('common_close')}
          onClick={onClose}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
        <h3 class="shortcuts-help-title">{t('shortcuts_title')}</h3>
        <table class="shortcuts-table">
          <tbody>
            {ROWS.map(([keys, descKey]) => (
              <tr key={descKey}>
                <td>
                  <kbd class="shortcut-key">{keys}</kbd>
                </td>
                <td>{t(descKey)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
