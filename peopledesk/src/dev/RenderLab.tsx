import { Profiler, useState, type ProfilerOnRenderCallback } from 'react';

/**
 * Shows the three steps of a React update in the console:
 *   1. Trigger – setCount() is called
 *   2. Render  – React calls the component functions (the console.info lines)
 *   3. Commit  – React updates the DOM, then calls the Profiler's onRender
 */

const logCommit: ProfilerOnRenderCallback = (id, phase, actualDuration) => {
  console.info(`[commit] <${id}> phase=${phase} took ${actualDuration.toFixed(2)}ms`);
};

function CounterDisplay({ count }: { count: number }) {
  console.info(`[render] CounterDisplay count=${count}`);
  return <p className="text-2xl font-semibold text-slate-900">Count: {count}</p>;
}

function StaticPanel() {
  console.info('[render] StaticPanel (no props, but its parent re-rendered)');
  return <p className="text-sm text-slate-500">I receive no props and never change.</p>;
}

export function RenderLab() {
  const [count, setCount] = useState(0);
  console.info('[render] RenderLab');

  return (
    <Profiler id="RenderLab" onRender={logCommit}>
      <div className="space-y-3">
        <button
          type="button"
          className="rounded bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          onClick={() => {
            console.info('[trigger] setCount called');
            setCount((previous) => previous + 1);
          }}
        >
          Increment
        </button>
        <CounterDisplay count={count} />
        <StaticPanel />
      </div>
    </Profiler>
  );
}
