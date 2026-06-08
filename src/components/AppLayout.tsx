import type { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { navigate } from "../lib/navigation";
import { Button } from "./ui/Button";
import { ChartIcon, CupIcon, GridIcon, HelpIcon, PlusIcon, SignOutIcon, TimerIcon, ToolsIcon, UsersIcon } from "./ui/Icons";
import { ErrorState, LoadingState } from "./ui/Status";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: GridIcon },
  { path: "/brew-logs", label: "Brew Log", icon: TimerIcon },
  { path: "/coffee-bags", label: "Coffee Bags", icon: CupIcon },
  { path: "/equipment", label: "Equipment", icon: ToolsIcon },
  { path: "/analytics", label: "Analytics", icon: ChartIcon },
  { path: "/community", label: "Community", icon: UsersIcon },
];

export function AppLayout({ route, children }: { route: string; children: ReactNode }) {
  const { user, logout } = useAuth();
  const { loading, error } = useData();

  return (
    <div className="app-surface min-h-svh text-neutral-950 lg:grid lg:grid-cols-[18rem_1fr]">
      <aside className="hidden min-h-svh border-r border-neutral-200 bg-white lg:flex lg:flex-col">
        <div className="flex items-center gap-3 px-7 py-8">
          <button
            className="grid size-11 place-items-center rounded-lg border border-neutral-200 bg-neutral-950 text-lg font-black text-white"
            onClick={() => navigate("/dashboard")}
          >
            B
          </button>
          <div>
            <button className="text-left text-2xl font-black leading-none text-neutral-950" onClick={() => navigate("/dashboard")}>
              Barista
            </button>
            <p className="mono-label mt-1 text-[0.68rem] text-neutral-500">Brew Analytics</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = route.startsWith(item.path);
            return (
              <button
                key={item.path}
                className={`relative flex min-h-12 items-center gap-3 rounded-lg px-5 text-left text-[1.02rem] font-bold transition duration-200 ${
                  active ? "bg-neutral-950 text-white" : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950"
                }`}
                onClick={() => navigate(item.path)}
              >
                {active ? <span className="absolute left-2 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full bg-red-500" /> : null}
                <Icon className="size-6" />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="border-t border-neutral-200 p-5">
          <Button className="w-full gap-2" onClick={() => navigate("/brew-logs/new")}>
            <PlusIcon className="size-5" />
            Start Brewing
          </Button>
          <div className="mt-6 flex flex-col gap-2">
            <button className="flex min-h-11 items-center gap-3 rounded-lg px-4 text-left text-neutral-500 transition hover:bg-neutral-50 hover:text-neutral-900">
              <HelpIcon className="size-5" />
              Support
            </button>
            <button className="flex min-h-11 items-center gap-3 rounded-lg px-4 text-left text-neutral-500 transition hover:bg-neutral-50 hover:text-neutral-900" onClick={logout}>
              <SignOutIcon className="size-5" />
              Sign Out
            </button>
            <span className="truncate px-4 text-xs text-neutral-400">{user?.email}</span>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <button className="flex items-center gap-3 text-left" onClick={() => navigate("/dashboard")}>
            <span className="grid size-10 place-items-center rounded-lg bg-neutral-950 font-black text-white">B</span>
            <span>
              <span className="block text-xl font-black leading-none">Barista</span>
              <span className="mono-label text-[0.62rem] text-neutral-500">Brew Analytics</span>
            </span>
          </button>
          <Button variant="secondary" className="px-3" onClick={() => navigate("/brew-logs/new")}>
            <PlusIcon className="size-5" />
          </Button>
        </div>
        <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {navItems.slice(0, 5).map((item) => {
            const active = route.startsWith(item.path);
            return (
              <button
                key={item.path}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-bold transition ${
                  active ? "bg-neutral-950 text-white" : "bg-white text-neutral-600"
                }`}
                onClick={() => navigate(item.path)}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex min-w-0 flex-col gap-12 px-5 py-8 md:px-12 lg:px-20 lg:py-16 xl:px-28 2xl:px-36">
        {error ? <ErrorState message={error} /> : null}
        {loading ? <LoadingState label="Syncing Firestore data" /> : children}
      </main>
    </div>
  );
}
