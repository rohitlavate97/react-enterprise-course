import { DATA_AS_OF, EMPLOYEES } from '@/features/employees/data/employees.mock';

/**
 * BEFORE extraction: the whole directory in one component.
 *
 * It works, and for a first draft that is fine. Count the problems:
 *  - status colours and labels are decided inline in two places
 *  - initials logic is duplicated for cards and rows
 *  - "new joiner" logic is buried in the JSX
 *  - nothing can be reused (an org chart or approval screen needs the same card)
 *  - nothing can be tested on its own
 *
 * Compare with src/features/employees/EmployeeDirectoryPage.tsx (AFTER).
 */
export function MonolithDirectory() {
  const asOf = new Date(DATA_AS_OF).getTime();
  const dayMs = 86_400_000;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Employees</h1>

      <div className="grid grid-cols-2 gap-3">
        {EMPLOYEES.filter((e) => {
          const age = asOf - new Date(e.dateOfJoining).getTime();
          return age >= 0 && age <= 90 * dayMs;
        }).map((e) => (
          <div key={e.id} className="rounded border border-slate-200 p-4">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-full bg-teal-100 font-semibold">
                {e.firstName.charAt(0)}
                {e.lastName.charAt(0)}
              </span>
              <div>
                <p className="font-semibold">
                  {e.firstName} {e.lastName}
                </p>
                <p className="text-sm text-slate-600">{e.designation}</p>
              </div>
              <span
                className={`ml-auto rounded-full px-2 text-xs ${
                  e.status === 'ACTIVE'
                    ? 'bg-emerald-50 text-emerald-700'
                    : e.status === 'ON_LEAVE'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-slate-100 text-slate-600'
                }`}
              >
                {e.status === 'ACTIVE' ? 'Active' : e.status === 'ON_LEAVE' ? 'On leave' : 'Exited'}
              </span>
            </div>
            <p className="mt-2 text-sm">Joined {e.dateOfJoining}</p>
          </div>
        ))}
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="text-left">Employee</th>
            <th className="text-left">Department</th>
            <th className="text-left">Status</th>
          </tr>
        </thead>
        <tbody>
          {EMPLOYEES.map((e) => (
            <tr key={e.id}>
              <td className="py-1">
                <span className="mr-2 inline-flex size-6 items-center justify-center rounded-full bg-teal-100 text-xs">
                  {e.firstName.charAt(0)}
                  {e.lastName.charAt(0)}
                </span>
                {e.firstName} {e.lastName}
              </td>
              <td>{e.department}</td>
              <td>
                <span
                  className={`rounded-full px-2 text-xs ${
                    e.status === 'ACTIVE'
                      ? 'bg-emerald-50 text-emerald-700'
                      : e.status === 'ON_LEAVE'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {e.status === 'ACTIVE'
                    ? 'Active'
                    : e.status === 'ON_LEAVE'
                      ? 'On leave'
                      : 'Exited'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
