import type { ReactNode } from "react";
import { BarChart3, CircleHelp, Coffee, Compass, Home, LogOut, Timer, UsersRound, Wrench, type LucideIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { navigate } from "../lib/navigation";
import { Button } from "./ui/Button";
import { PlusIcon } from "./ui/Icons";
import { ExpandableTabs, type TabItem } from "./ui/expandable-tabs";
import { ErrorState, LoadingState } from "./ui/Status";
import { Particles } from "./ui/Particles";

type NavItem =
  | { path: string; label: string; icon: LucideIcon; action?: never; type?: never }
  | { action: "logout"; label: string; icon: LucideIcon; path?: never; type?: never }
  | { type: "separator"; path?: never; label?: never; icon?: never; action?: never };

const navItems: NavItem[] = [
  { path: "/dashboard", label: "Dashboard", icon: Home },
  { path: "/brew-logs", label: "Brew Log", icon: Timer },
  { type: "separator" as const },
  { path: "/coffee-bags", label: "Coffee Bags", icon: Coffee },
  { path: "/equipment", label: "Equipment", icon: Wrench },
  { path: "/discover", label: "Discover", icon: Compass },
  { path: "/analytics", label: "Analytics", icon: BarChart3 },
  { path: "/community", label: "Community", icon: UsersRound },
  { type: "separator" as const },
  { path: "/support", label: "Support", icon: CircleHelp },
  { action: "logout" as const, label: "Sign Out", icon: LogOut },
];

export function AppLayout({ route, children }: { route: string; children: ReactNode }) {
  const { logout } = useAuth();
  const { loading, error } = useData();
  const activeIndex = navItems.findIndex((item) => typeof item.path === "string" && route.startsWith(item.path));
  const tabs: TabItem[] = navItems.map((item) => ("type" in item ? { type: "separator" } : { title: item.label, icon: item.icon }));

  function handleTabChange(index: number | null) {
    if (index == null) return;
    const item = navItems[index];
    if (!item || "type" in item) return;
    if ("action" in item && item.action === "logout") {
      void logout();
      return;
    }
    if (item.path === "/support") return;
    navigate(item.path);
  }

  return (
    <div className="app-surface relative isolate min-h-svh text-neutral-950">
      <Particles
				color="#666666"
				quantity={500}
				ease={20}
				className="absolute inset-0 z-0"
			/>
      <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/90 px-5 py-3 backdrop-blur md:px-8 lg:px-10">
        <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-3">
          <button className="flex items-center gap-3 text-left" onClick={() => navigate("/dashboard")}>
            <span className="grid size-10 place-items-center rounded-lg border border-neutral-200 bg-white p-1.5">
              <img src="/barista-logo.svg" alt="Barista" className="size-full object-contain" />
            </span>
            <span>
              <span className="block text-xl font-black leading-none">Barista</span>
              <span className="mono-label text-[0.62rem] text-neutral-500">Brew Analytics</span>
            </span>
          </button>
          <Button variant="secondary" className="px-3" onClick={() => navigate("/brew-logs/new")}>
            <PlusIcon className="size-5" />
          </Button>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-[1280px] min-w-0 flex-col gap-12 px-5 pb-36 pt-8 md:px-8 lg:px-10 lg:py-16 lg:pb-40 xl:px-8 2xl:px-0">
        {error ? <ErrorState message={error} /> : null}
        {loading ? <LoadingState label="Syncing Firestore data" /> : children}
      </main>

      <div className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-3">
        <ExpandableTabs
          tabs={tabs}
          selectedIndex={activeIndex >= 0 ? activeIndex : null}
          onChange={handleTabChange}
          activeColor="text-red-500"
          className="max-w-[calc(100vw-1.5rem)] border-neutral-200 bg-white/92 text-neutral-950 shadow-[0_16px_50px_rgba(0,0,0,0.14)] backdrop-blur-xl"
        />
      </div>
    </div>
  );
}
