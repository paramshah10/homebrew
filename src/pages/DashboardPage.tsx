import { Button } from "../components/ui/Button";
import { PlusIcon } from "../components/ui/Icons";
import { Grid, PageHeader, Panel } from "../components/ui/Page";
import { EmptyState } from "../components/ui/Status";
import { StatBlock } from "../components/ui/StatBlock";
import { useData } from "../context/DataContext";
import { computePersonalAnalytics } from "../lib/analytics";
import { displayDate } from "../lib/dates";
import { formatAverage, plural } from "../lib/format";
import { navigate } from "../lib/navigation";

export function DashboardPage() {
  const { brewLogs } = useData();
  const analytics = computePersonalAnalytics(brewLogs);
  const recentLogs = brewLogs.slice(0, 5);

  return (
    <>
      <PageHeader
        title="Dashboard"
        eyebrow="Personal brew performance, recent cups, and best recurring patterns."
        action={
          <Button className="gap-2" onClick={() => navigate("/brew-logs/new")}>
            <PlusIcon className="size-5" />
            Start Brewing
          </Button>
        }
      />
      <Grid>
        <StatBlock label="Average rating" value={formatAverage(analytics.averageOverall)} detail={plural(analytics.totalLogs, "log")} />
        <StatBlock
          label="Best coffee"
          value={analytics.bestCoffeeBag?.label ?? "No data"}
          detail={analytics.bestCoffeeBag ? `${formatAverage(analytics.bestCoffeeBag.average)} avg` : undefined}
        />
        <StatBlock
          label="Best method"
          value={analytics.bestBrewMethod?.label ?? "No data"}
          detail={analytics.bestBrewMethod ? `${formatAverage(analytics.bestBrewMethod.average)} avg` : undefined}
        />
        <StatBlock
          label="Most used"
          value={analytics.mostUsedCoffeeBags[0]?.label ?? "No data"}
          detail={analytics.mostUsedCoffeeBags[0] ? plural(analytics.mostUsedCoffeeBags[0].count, "log") : undefined}
        />
        <StatBlock
          label="Most-used method"
          value={analytics.mostUsedBrewMethods[0]?.label ?? "No data"}
          detail={analytics.mostUsedBrewMethods[0] ? plural(analytics.mostUsedBrewMethods[0].count, "log") : undefined}
        />
      </Grid>

      <Panel>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-black text-neutral-950">Recent brew logs</h2>
          <Button variant="ghost" onClick={() => navigate("/brew-logs")}>
            View all
          </Button>
        </div>
        {recentLogs.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No brew logs yet"
              body="Add a coffee bag, equipment, then record your first cup."
              action={
                <Button className="gap-2" onClick={() => navigate("/brew-logs/new")}>
                  <PlusIcon className="size-5" />
                  New Brew Log
                </Button>
              }
            />
          </div>
        ) : (
          <div className="mt-4 divide-y divide-neutral-100">
            {recentLogs.map((log) => (
              <button
                key={log.id}
                className="grid w-full gap-2 rounded-lg px-2 py-3 text-left transition hover:bg-neutral-50 md:grid-cols-[1fr_180px_80px]"
                onClick={() => navigate(`/brew-logs/${log.id}`)}
              >
                <span>
                  <span className="block font-bold text-neutral-950">{log.coffeeBagSnapshot.name}</span>
                  <span className="text-sm text-neutral-500">{log.brewMethodSnapshot.name}</span>
                </span>
                <span className="text-sm text-neutral-500">{displayDate(log.brewedAt)}</span>
                <span className="font-black text-red-500">{formatAverage(log.rating.overall)}</span>
              </button>
            ))}
          </div>
        )}
      </Panel>
    </>
  );
}
