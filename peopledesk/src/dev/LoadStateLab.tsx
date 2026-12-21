import { useState } from 'react';
import { EmployeeDirectoryView } from '@/features/employees/components/EmployeeDirectoryView';
import { DATA_AS_OF, EMPLOYEES } from '@/features/employees/data/employees.mock';
import type { Employee } from '@/features/employees/model/employee';
import type { LoadState } from '@/shared/types/loadState';

type Scenario = 'loading' | 'error' | 'empty' | 'success';

const SCENARIOS: Record<Scenario, LoadState<readonly Employee[]>> = {
  loading: { status: 'loading' },
  error: { status: 'error', message: 'The server did not respond (HTTP 503). Please try again.' },
  empty: { status: 'success', data: [] },
  success: { status: 'success', data: EMPLOYEES },
};

/** Renders the real directory view in each state, as Storybook will in Phase 08. */
export function LoadStateLab() {
  const [scenario, setScenario] = useState<Scenario>('loading');
  const [retries, setRetries] = useState(0);

  return (
    <div className="space-y-4">
      <fieldset className="flex flex-wrap gap-4 text-sm">
        <legend className="sr-only">Load state</legend>
        {(Object.keys(SCENARIOS) as Scenario[]).map((option) => (
          <label key={option} className="flex items-center gap-1">
            <input
              type="radio"
              name="load-state"
              checked={scenario === option}
              onChange={() => {
                setScenario(option);
              }}
            />
            {option}
          </label>
        ))}
        <span className="text-slate-500">Retry clicked: {retries}</span>
      </fieldset>
      <div className="rounded border border-slate-200 p-4">
        <EmployeeDirectoryView
          state={SCENARIOS[scenario]}
          asOf={DATA_AS_OF}
          onRetry={() => {
            setRetries((count) => count + 1);
          }}
        />
      </div>
    </div>
  );
}
