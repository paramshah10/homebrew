import type { ReactNode } from "react";

export function PageHeader({ title, eyebrow, action }: { title: string; eyebrow?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow ? <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{eyebrow}</p> : null}
        <h1 className="mt-1 text-3xl font-semibold text-stone-950">{title}</h1>
      </div>
      {action ? <div className="flex flex-wrap gap-2">{action}</div> : null}
    </div>
  );
}

export function Panel({ children }: { children: ReactNode }) {
  return <section className="rounded-md border border-stone-200 bg-white p-5 shadow-sm">{children}</section>;
}

export function Grid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{children}</div>;
}
