import { useEffect, useState } from 'react';

/**
 * Business scenario: a treasury dashboard shows a live USD/INR rate next to a
 * large table of today's payments. The rate changes every second.
 *
 * Where the rate's state lives decides how much of the screen re-renders.
 */

const ROW_COUNT = 300;

function nextRate(previous: number): number {
  const change = (Math.random() - 0.5) * 0.08;
  return Number((previous + change).toFixed(4));
}

/** Custom hook preview (full treatment in Phase 06). */
function useLiveRate(initial: number): number {
  const [rate, setRate] = useState(initial);
  useEffect(() => {
    const id = setInterval(() => {
      setRate((previous) => nextRate(previous));
    }, 1000);
    return () => {
      clearInterval(id); // cleanup: stop the timer when the component unmounts
    };
  }, []);
  return rate;
}

function RateBadge({ rate }: { rate: number }) {
  return (
    <p className="font-mono text-lg">
      USD/INR <span className="font-semibold text-brand-700">{rate.toFixed(4)}</span>
    </p>
  );
}

/** Stand-in for an expensive component: 300 rows. */
function PaymentsTable() {
  // Logging is fine; mutating a module-level counter here would not be (renders must be pure).
  console.info(`[render] PaymentsTable at ${new Date().toLocaleTimeString()}`);
  return (
    <div className="max-h-40 overflow-auto rounded border border-slate-200 text-xs">
      <table className="w-full">
        <tbody>
          {Array.from({ length: ROW_COUNT }, (_, index) => (
            <tr key={index} className="odd:bg-slate-50">
              <td className="px-2 py-1">PAY-{String(index + 1).padStart(4, '0')}</td>
              <td className="px-2 py-1 text-right">
                ₹{((index + 1) * 1375).toLocaleString('en-IN')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Version A: state lifted to the page. Every tick re-renders the table too. */
function PageLevelState() {
  const rate = useLiveRate(83.12);
  return (
    <div className="space-y-2">
      <RateBadge rate={rate} />
      <PaymentsTable />
    </div>
  );
}

/** Version B: state colocated in the only component that needs it. */
function LiveRate() {
  const rate = useLiveRate(83.12);
  return <RateBadge rate={rate} />;
}

function ColocatedState() {
  return (
    <div className="space-y-2">
      <LiveRate />
      <PaymentsTable />
    </div>
  );
}

export function TickerLab() {
  const [mode, setMode] = useState<'page' | 'colocated'>('page');

  return (
    <div className="space-y-3">
      <fieldset className="flex gap-4 text-sm">
        <legend className="sr-only">Where the rate state lives</legend>
        <label className="flex items-center gap-1">
          <input
            type="radio"
            name="mode"
            checked={mode === 'page'}
            onChange={() => {
              setMode('page');
            }}
          />
          State at page level
        </label>
        <label className="flex items-center gap-1">
          <input
            type="radio"
            name="mode"
            checked={mode === 'colocated'}
            onChange={() => {
              setMode('colocated');
            }}
          />
          State colocated
        </label>
      </fieldset>
      {mode === 'page' ? <PageLevelState /> : <ColocatedState />}
    </div>
  );
}
