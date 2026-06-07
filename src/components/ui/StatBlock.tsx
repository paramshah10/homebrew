import { formatAverage, plural } from "../../lib/format";
import type { AverageStat } from "../../types";

export function StatBlock({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="rounded-md border border-stone-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-stone-950">{value}</p>
      {detail ? <p className="mt-1 text-sm text-stone-500">{detail}</p> : null}
    </div>
  );
}

export function StatList({ title, stats, limit = 6 }: { title: string; stats: AverageStat[]; limit?: number }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-base font-semibold text-stone-950">{title}</h3>
      {stats.length === 0 ? (
        <p className="rounded-md border border-dashed border-stone-300 p-4 text-sm text-stone-500">No data yet.</p>
      ) : (
        <div className="overflow-hidden rounded-md border border-stone-200 bg-white">
          {stats.slice(0, limit).map((stat) => (
            <div key={stat.id} className="flex items-center justify-between gap-4 border-b border-stone-100 p-3 last:border-b-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-stone-900">{stat.label}</p>
                <p className="text-xs text-stone-500">{plural(stat.count, "log")}</p>
              </div>
              <p className="text-sm font-semibold text-stone-950">{formatAverage(stat.average)}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
