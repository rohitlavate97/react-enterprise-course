/**
 * jsdom 31 HIDES closed popovers (its default stylesheet has the
 * `[popover]:not(:popover-open)` rule) but does not implement opening them:
 * no popovertarget behaviour, no showPopover(). This TEST-ONLY stand-in makes
 * an invoker button toggle its popover and Escape close it, by toggling an
 * inline display (which wins over the default stylesheet). Light dismiss,
 * the top layer and anchoring are checked in a real browser.
 */
if (typeof HTMLElement !== 'undefined' && !('showPopover' in HTMLElement.prototype)) {
  const open = new WeakSet<HTMLElement>();
  const show = (el: HTMLElement) => {
    open.add(el);
    el.style.display = 'block';
  };
  const hide = (el: HTMLElement) => {
    open.delete(el);
    el.style.removeProperty('display');
  };

  Object.defineProperties(HTMLElement.prototype, {
    showPopover: {
      value(this: HTMLElement) {
        show(this);
      },
    },
    hidePopover: {
      value(this: HTMLElement) {
        hide(this);
      },
    },
    togglePopover: {
      value(this: HTMLElement) {
        if (open.has(this)) hide(this);
        else show(this);
      },
    },
  });

  document.addEventListener('click', (event) => {
    const invoker = (event.target as Element | null)?.closest('[popovertarget]');
    const id = invoker?.getAttribute('popovertarget');
    const target = id ? document.getElementById(id) : null;
    if (target) (target as HTMLElement & { togglePopover: () => void }).togglePopover();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll<HTMLElement>('[popover]').forEach(hide);
  });
}
