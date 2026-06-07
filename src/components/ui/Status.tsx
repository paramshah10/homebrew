import type { ReactNode } from "react";

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-stone-300 bg-stone-50 p-6 text-center">
      <p className="font-semibold text-stone-900">{title}</p>
      {body ? <p className="mt-2 text-sm text-stone-600">{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">{message}</div>;
}

export function LoadingState({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-stone-200 bg-white p-4 text-sm text-stone-600">
      <span className="size-4 animate-spin rounded-full border-2 border-stone-300 border-t-stone-900" />
      {label}
    </div>
  );
}
