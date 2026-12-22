/**
 * jsdom 31 hides [popover] elements with its built-in stylesheet but has no
 * showPopover()/hidePopover(), so a popover can never be shown in tests.
 * This MINIMAL STAND-IN FOR TESTS ONLY makes a shown popover visible to
 * Testing Library. It provides no top layer, no light dismiss and no
 * :popover-open matching: those were checked in Chrome (see the phase text).
 */
if (typeof HTMLElement !== 'undefined' && !('showPopover' in HTMLElement.prototype)) {
  Object.defineProperties(HTMLElement.prototype, {
    showPopover: {
      value(this: HTMLElement) {
        this.style.setProperty('display', 'block');
      },
    },
    hidePopover: {
      value(this: HTMLElement) {
        this.style.removeProperty('display');
      },
    },
  });
}
