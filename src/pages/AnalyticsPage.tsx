import { useMemo, useState } from "react";
import { Field, SelectInput } from "../components/ui/Field";
import { Grid, PageHeader, Panel } from "../components/ui/Page";
import { EmptyState } from "../components/ui/Status";
import { StatBlock, StatList } from "../components/ui/StatBlock";
import { useData } from "../context/DataContext";
import { averageRating, computePersonalAnalytics, parameterValueInsights, topParameterCombinations } from "../lib/analytics";
import { formatAverage, plural } from "../lib/format";
import { BrewLogMiniList } from "./BrewLogsPage";
import type { AverageStat } from "../types";

export function AnalyticsPage() {
  const { coffeeBags, brewMethods, brewLogs } = useData();
  const analytics = useMemo(() => computePersonalAnalytics(brewLogs), [brewLogs]);
  const [selectedCoffeeBagId, setSelectedCoffeeBagId] = useState("");
  const [selectedBrewMethodId, setSelectedBrewMethodId] = useState("");

  const matchingLogs = useMemo(
    () =>
      brewLogs
        .filter((log) => !selectedCoffeeBagId || log.coffeeBagId === selectedCoffeeBagId)
        .filter((log) => !selectedBrewMethodId || log.brewMethodId === selectedBrewMethodId)
        .sort((a, b) => b.rating.overall - a.rating.overall),
    [brewLogs, selectedCoffeeBagId, selectedBrewMethodId],
  );
  const parameterCombos = topParameterCombinations(matchingLogs);
  const parameterSignals = parameterValueInsights(matchingLogs);
  const preferenceSummary: Array<[string, AverageStat | undefined]> = [
    ["Coffee bag", analytics.bestCoffeeBag],
    ["Brew method", analytics.bestBrewMethod],
    ["Equipment", analytics.bestEquipment],
    ["Roast level", analytics.bestRoastLevel],
    ["Origin", analytics.bestOrigin],
    ["Process", analytics.bestProcess],
    ["Bean type", analytics.bestBeanType],
    ["Roaster/company", analytics.bestRoasterCompany],
  ];

  if (brewLogs.length === 0) {
    return (
      <>
        <PageHeader title="Analytics" eyebrow="Personal preference model" />
        <EmptyState title="Not enough data yet" body="Add brew logs to compute averages and preference summaries." />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Analytics" eyebrow="Signed-in user logs only" />
      <Grid>
        <StatBlock label="Overall average" value={formatAverage(analytics.averageOverall)} detail={plural(analytics.totalLogs, "log")} />
        <StatBlock label="Best roast" value={analytics.bestRoastLevel?.label ?? "No data"} detail={analytics.bestRoastLevel ? `${formatAverage(analytics.bestRoastLevel.average)} avg` : undefined} />
        <StatBlock label="Best method" value={analytics.bestBrewMethod?.label ?? "No data"} detail={analytics.bestBrewMethod ? `${formatAverage(analytics.bestBrewMethod.average)} avg` : undefined} />
        <StatBlock label="Best equipment" value={analytics.bestEquipment?.label ?? "No data"} detail={analytics.bestEquipment ? `${formatAverage(analytics.bestEquipment.average)} avg` : undefined} />
      </Grid>

      <Panel>
        <h2 className="text-lg font-semibold">Preference summary</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {preferenceSummary.map(([label, stat]) => (
            <div key={label} className="rounded-lg bg-neutral-50 p-3">
              <p className="mono-label text-[0.65rem] text-neutral-500">{label}</p>
              <p className="mt-1 font-semibold">{stat ? stat.label : "No data"}</p>
              {stat ? <p className="text-xs text-neutral-500">{formatAverage(stat.average)} avg from {plural(stat.count, "log")}</p> : null}
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-3">
        <StatList title="Highest-rated coffee bags" stats={analytics.averageByCoffeeBag} />
        <StatList title="Highest-rated brew methods" stats={analytics.averageByBrewMethod} />
        <StatList title="Highest-rated equipment" stats={analytics.averageByEquipment} />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <StatList title="Most-used coffee bags" stats={analytics.mostUsedCoffeeBags} />
        <StatList title="Most-used brew methods" stats={analytics.mostUsedBrewMethods} />
        <StatList title="Most-used equipment" stats={analytics.mostUsedEquipment} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <StatList title="Average by roast level" stats={analytics.averageByRoastLevel} />
        <StatList title="Average by origin" stats={analytics.averageByOrigin} />
        <StatList title="Average by process" stats={analytics.averageByProcess} />
        <StatList title="Average by roaster/company" stats={analytics.averageByRoasterCompany} />
        <StatList title="Average by bean type" stats={analytics.averageByBeanType} />
      </div>

      <Panel>
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Coffee + brew method drilldown</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Coffee bag">
              <SelectInput value={selectedCoffeeBagId} onChange={(event) => setSelectedCoffeeBagId(event.target.value)}>
                <option value="">All coffee bags</option>
                {coffeeBags.map((bag) => (
                  <option key={bag.id} value={bag.id}>
                    {bag.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Brew method">
              <SelectInput value={selectedBrewMethodId} onChange={(event) => setSelectedBrewMethodId(event.target.value)}>
                <option value="">All brew methods</option>
                {brewMethods.map((method) => (
                  <option key={method.id} value={method.id}>
                    {method.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <Grid>
            <StatBlock label="Matching average" value={formatAverage(averageRating(matchingLogs))} detail={plural(matchingLogs.length, "matching log")} />
            <StatBlock label="Best matching cup" value={formatAverage(matchingLogs[0]?.rating.overall)} detail={matchingLogs[0]?.coffeeBagSnapshot.name} />
          </Grid>
          <div className="grid gap-6 lg:grid-cols-2">
            <section>
              <h3 className="mb-3 font-semibold">Matching logs</h3>
              {matchingLogs.length > 0 ? <BrewLogMiniList logs={matchingLogs} /> : <EmptyState title="No matching logs" />}
            </section>
            <div className="flex flex-col gap-6">
              <StatList title="Top parameter combinations" stats={parameterCombos} />
              <StatList title="Parameter signals" stats={parameterSignals} />
            </div>
          </div>
          <p className="rounded-lg bg-neutral-50 p-4 text-sm text-neutral-600">
            Parameter summary uses the highest-rated matching combinations. It is directional only until sample size grows.
          </p>
        </div>
      </Panel>
    </>
  );
}
