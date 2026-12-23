/**
 * jsdom 31 does not implement HTMLDialogElement.showModal() or close().
 * This is a MINIMAL STAND-IN FOR TESTS ONLY, covering what our components rely
 * on: the open attribute, the close event, focus moving in and back, and
 * Escape firing a cancelable `cancel` event. It does NOT provide the top
 * layer, an inert background or real focus trapping: those are checked in a
 * real browser (Storybook and the Playwright run described in the phase text).
 */
const FOCUSABLE =
  '[autofocus], button:not(:disabled), [href], input:not(:disabled), select, textarea, [tabindex]:not([tabindex="-1"])';

if (typeof HTMLDialogElement !== 'undefined' && !('showModal' in HTMLDialogElement.prototype)) {
  const opener = new WeakMap<HTMLDialogElement, Element | null>();

  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: {
      value(this: HTMLDialogElement) {
        opener.set(this, document.activeElement);
        this.setAttribute('open', '');
        // Content may render a moment later (React commits it with `open`).
        queueMicrotask(() => {
          this.querySelector<HTMLElement>(FOCUSABLE)?.focus();
        });
      },
    },
    close: {
      value(this: HTMLDialogElement) {
        if (!this.hasAttribute('open')) return;
        this.removeAttribute('open');
        this.dispatchEvent(new Event('close'));
        const previous = opener.get(this);
        if (previous instanceof HTMLElement) previous.focus();
      },
    },
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    const dialog = Array.from(document.querySelectorAll('dialog[open]')).at(-1);
    if (!(dialog instanceof HTMLDialogElement)) return;
    const cancel = new Event('cancel', { cancelable: true });
    if (dialog.dispatchEvent(cancel)) dialog.close();
  });
}
