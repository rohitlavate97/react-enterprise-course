import { useEffect, useEffectEvent } from 'react';

function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  );
}

/**
 * Calls `onTrigger` when `key` is pressed anywhere on the page, except while
 * the user is typing in a form field or holding a modifier key.
 */
export function useKeyboardShortcut(key: string, onTrigger: () => void): void {
  // useEffectEvent (stable since React 19.2): a function that always sees the
  // latest `onTrigger`, without making the effect re-subscribe when it changes.
  const trigger = useEffectEvent(onTrigger);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== key || event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;
      event.preventDefault(); // e.g. stop "/" opening the browser's quick-find
      trigger();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [key]); // `trigger` is an Effect Event: never a dependency
}
