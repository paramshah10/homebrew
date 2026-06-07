import { Button } from "../components/ui/Button";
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
        eyebrow="Personal brew performance"
        action={<Button onClick={() => navigate("/brew-logs/new")}>New Brew Log</Button>}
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
          <h2 className="text-lg font-semibold">Recent brew logs</h2>
          <Button variant="ghost" onClick={() => navigate("/brew-logs")}>
            View all
          </Button>
        </div>
        {recentLogs.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No brew logs yet"
              body="Add a coffee bag, equipment, then record your first cup."
              action={<Button onClick={() => navigate("/brew-logs/new")}>New Brew Log</Button>}
            />
          </div>
        ) : (
          <div className="mt-4 divide-y divide-stone-100">
            {recentLogs.map((log) => (
              <button
                key={log.id}
                className="grid w-full gap-2 py-3 text-left md:grid-cols-[1fr_180px_80px]"
                onClick={() => navigate(`/brew-logs/${log.id}`)}
              >
                <span>
                  <span className="block font-medium">{log.coffeeBagSnapshot.name}</span>
                  <span className="text-sm text-stone-500">{log.brewMethodSnapshot.name}</span>
                </span>
                <span className="text-sm text-stone-500">{displayDate(log.brewedAt)}</span>
                <span className="font-semibold">{formatAverage(log.rating.overall)}</span>
              </button>
            ))}
          </div>
        )}
      </Panel>
    </>
  );
}
