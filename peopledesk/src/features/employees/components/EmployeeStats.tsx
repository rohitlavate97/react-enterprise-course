interface Stat {
  label: string;
  value: number;
  hint: string;
}

interface EmployeeStatsProps {
  stats: readonly Stat[];
}

export function EmployeeStats({ stats }: EmployeeStatsProps) {
  return (
    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <dt className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            {stat.label}
          </dt>
          <dd className="mt-1 text-2xl font-bold text-slate-900">{stat.value}</dd>
          <dd className="text-xs text-slate-500">{stat.hint}</dd>
        </div>
      ))}
    </dl>
  );
}
