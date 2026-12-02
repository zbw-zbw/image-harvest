// Component tests for sidepanel/components/ToastContainer.tsx — the optional
// inline action button (UX sprint #1, "Retry N failed" on partial ZIP failure):
//   - No action → no button rendered
//   - Clicking the action dismisses the toast FIRST, then fires onClick
//     (so a retry that raises its own toast is not raced by this one)

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/preact';

import { ToastContainer } from '../sidepanel/components/ToastContainer';
import { store } from '../sidepanel/state';

beforeEach(() => {
  store.reset();
});

afterEach(() => {
  cleanup();
  store.reset();
});

describe('<ToastContainer> — inline action', () => {
  it('renders no button for a plain toast', () => {
    store.set('toasts', [{ id: 1, message: 'plain', type: 'info', fadingOut: false }]);
    const { container } = render(<ToastContainer />);

    expect(container.querySelector('.toast')?.textContent).toBe('plain');
    expect(container.querySelector('.toast-action')).toBeNull();
  });

  it('renders the action label and dismisses the toast before firing onClick', () => {
    const onClick = vi.fn();
    store.set('toasts', [
      {
        id: 1,
        message: 'partial',
        type: 'warning',
        fadingOut: false,
        action: { label: 'Retry 2', onClick },
      },
    ]);
    const { container } = render(<ToastContainer />);

    const btn = container.querySelector('.toast-action') as HTMLElement | null;
    expect(btn?.textContent).toBe('Retry 2');

    fireEvent.click(btn as HTMLElement);

    expect(store.state.toasts).toHaveLength(0);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
