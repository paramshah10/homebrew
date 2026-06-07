import type { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { navigate } from "../lib/navigation";
import { Button } from "./ui/Button";
import { ErrorState, LoadingState } from "./ui/Status";

const navItems = [
  { path: "/dashboard", label: "Dashboard" },
  { path: "/brew-logs", label: "Brew Logs" },
  { path: "/coffee-bags", label: "Coffee Bags" },
  { path: "/equipment", label: "Equipment" },
  { path: "/analytics", label: "Analytics" },
];

export function AppLayout({ route, children }: { route: string; children: ReactNode }) {
  const { user, logout } = useAuth();
  const { loading, error } = useData();

  return (
    <div className="min-h-svh bg-stone-100 text-stone-950">
      <header className="sticky top-0 z-10 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-4">
            <button className="text-left text-xl font-semibold" onClick={() => navigate("/dashboard")}>
              Barista
            </button>
            <Button variant="ghost" className="lg:hidden" onClick={logout}>
              Sign out
            </Button>
          </div>
          <nav className="flex gap-2 overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.path}
                className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition ${
                  route.startsWith(item.path) ? "bg-stone-950 text-white" : "text-stone-600 hover:bg-stone-100"
                }`}
                onClick={() => navigate(item.path)}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <span className="max-w-52 truncate text-sm text-stone-500">{user?.email}</span>
            <Button variant="secondary" onClick={logout}>
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6">
        {error ? <ErrorState message={error} /> : null}
        {loading ? <LoadingState label="Syncing Firestore data" /> : children}
      </main>
    </div>
  );
}
