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
    <div className="panel rounded-lg p-4">
      <p className="mono-label text-[0.65rem] font-semibold text-neutral-500">{label}</p>
      <p className="mt-2 truncate text-2xl font-black text-neutral-950">{value}</p>
      {detail ? <p className="mt-1 truncate text-sm text-neutral-500">{detail}</p> : null}
    </div>
  );
}

export function StatList({ title, stats, limit = 6 }: { title: string; stats: AverageStat[]; limit?: number }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-base font-black text-neutral-950">{title}</h3>
      {stats.length === 0 ? (
        <p className="panel rounded-lg border-dashed p-4 text-sm text-neutral-500">No data yet.</p>
      ) : (
        <div className="panel overflow-hidden rounded-lg">
          {stats.slice(0, limit).map((stat) => (
            <div key={stat.id} className="flex items-center justify-between gap-4 border-b border-neutral-100 p-3 last:border-b-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-neutral-950">{stat.label}</p>
                <p className="mono-label text-[0.62rem] text-neutral-400">{plural(stat.count, "log")}</p>
              </div>
              <p className="text-sm font-black text-red-500">{formatAverage(stat.average)}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
