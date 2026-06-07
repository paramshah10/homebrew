import type { ReactNode } from "react";

export function PageHeader({ title, eyebrow, action }: { title: string; eyebrow?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
      <div>
        <h1 className="font-serif text-4xl font-black leading-tight text-neutral-950 md:text-6xl">{title}</h1>
        {eyebrow ? <p className="mt-3 max-w-3xl text-lg text-neutral-700">{eyebrow}</p> : null}
      </div>
      {action ? <div className="flex flex-wrap gap-2">{action}</div> : null}
    </div>
  );
}

export function Panel({ children }: { children: ReactNode }) {
  return <section className="panel rounded-lg p-5">{children}</section>;
}

export function Grid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{children}</div>;
}
