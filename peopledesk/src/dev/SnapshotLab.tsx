import { useState } from 'react';

/**
 * State is a snapshot. Within one render, `count` is a constant: calling the
 * setter does not change it, it asks React for a NEXT render with a new value.
 */
export function SnapshotLab() {
  const [count, setCount] = useState(0);
  const [lastLogged, setLastLogged] = useState<string>('–');

  function addThreeNaively() {
    // All three read the same snapshot (say 0) and ask for 0 + 1. Result: 1.
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  }

  function addThreeWithUpdater() {
    // Each updater receives the result of the previous one: 0→1→2→3.
    setCount((previous) => previous + 1);
    setCount((previous) => previous + 1);
    setCount((previous) => previous + 1);
  }

  function incrementAndLog() {
    setCount(count + 1);
    // Still the old snapshot: the new value only exists in the next render.
    console.info('count right after setCount:', count);
    setLastLogged(String(count));
  }

  console.info(`[render] SnapshotLab count=${count}`);

  return (
    <div className="space-y-3">
      <p className="text-2xl font-semibold" aria-live="polite">
        Count: {count}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded bg-slate-800 px-3 py-1.5 text-sm text-white"
          onClick={addThreeNaively}
        >
          +3 with setCount(count + 1)
        </button>
        <button
          type="button"
          className="rounded bg-slate-800 px-3 py-1.5 text-sm text-white"
          onClick={addThreeWithUpdater}
        >
          +3 with updater functions
        </button>
        <button
          type="button"
          className="rounded border border-slate-300 px-3 py-1.5 text-sm"
          onClick={incrementAndLog}
        >
          +1 and log count
        </button>
        <button
          type="button"
          className="rounded border border-slate-300 px-3 py-1.5 text-sm"
          onClick={() => {
            setCount(0);
            setLastLogged('–');
          }}
        >
          Reset
        </button>
      </div>
      <p className="text-sm text-slate-600">
        Value logged right after setCount: <span className="font-mono">{lastLogged}</span>
      </p>
    </div>
  );
}
