import type { ReactNode } from "react";

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="panel rounded-lg border-dashed p-8 text-center">
      <p className="font-bold text-neutral-950">{title}</p>
      {body ? <p className="mt-2 text-sm text-neutral-600">{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{message}</div>;
}

export function LoadingState({ label = "Loading" }: { label?: string }) {
  return (
    <div className="panel flex items-center gap-3 rounded-lg p-4 text-sm text-neutral-600">
      <span className="size-4 animate-spin rounded-full border-2 border-neutral-200 border-t-neutral-950" />
      {label}
    </div>
  );
}
