import { useState } from 'react';
import { KeysLab } from '@/dev/KeysLab';
import { LoadStateLab } from '@/dev/LoadStateLab';
import { MonolithDirectory } from '@/dev/MonolithDirectory';
import { RenderLab } from '@/dev/RenderLab';
import { SnapshotLab } from '@/dev/SnapshotLab';
import { TickerLab } from '@/dev/TickerLab';

type LabId = 'render' | 'ticker' | 'monolith' | 'keys' | 'states' | 'snapshot';

const LABS: { id: LabId; label: string }[] = [
  { id: 'render', label: 'Render lab' },
  { id: 'ticker', label: 'State placement lab' },
  { id: 'monolith', label: 'Before extraction (Phase 02)' },
  { id: 'keys', label: 'Keys lab (Phase 04)' },
  { id: 'states', label: 'Load states (Phase 04)' },
  { id: 'snapshot', label: 'State snapshots (Phase 05)' },
];

/** Development-only experiments. Never shipped to production. */
export function DevLab() {
  const [active, setActive] = useState<LabId>('render');

  return (
    <section className="mt-12 rounded-lg border border-dashed border-sky-300 bg-sky-50 p-6">
      <h2 className="text-lg font-semibold text-sky-900">Developer lab (dev builds only)</h2>
      <p className="mt-1 text-sm text-sky-800">
        Open the browser console and React DevTools while you use these.
      </p>

      <div role="tablist" aria-label="Labs" className="mt-4 flex gap-2">
        {LABS.map((lab) => (
          <button
            key={lab.id}
            type="button"
            role="tab"
            aria-selected={active === lab.id}
            onClick={() => {
              setActive(lab.id);
            }}
            className={`rounded px-3 py-1.5 text-sm font-medium ${
              active === lab.id ? 'bg-sky-700 text-white' : 'bg-white text-sky-800 hover:bg-sky-100'
            }`}
          >
            {lab.label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-md bg-white p-4" role="tabpanel">
        {active === 'render' && <RenderLab />}
        {active === 'ticker' && <TickerLab />}
        {active === 'monolith' && <MonolithDirectory />}
        {active === 'keys' && <KeysLab />}
        {active === 'states' && <LoadStateLab />}
        {active === 'snapshot' && <SnapshotLab />}
      </div>
    </section>
  );
}
