import { useMemo, useState } from "react";
import { BrewLogForm } from "../components/forms/BrewLogForm";
import { Button } from "../components/ui/Button";
import { ArrowRightIcon, PlusIcon, SearchIcon, SlidersIcon } from "../components/ui/Icons";
import { Grid, PageHeader, Panel } from "../components/ui/Page";
import { EmptyState } from "../components/ui/Status";
import { StarRating } from "../components/ui/StarRating";
import { StatBlock } from "../components/ui/StatBlock";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { ratingBreakdown } from "../lib/analytics";
import { displayDate } from "../lib/dates";
import { createBrewLog, deleteBrewLog, updateBrewLog, type BrewLogInput } from "../lib/firestore";
import { formatAverage, plural } from "../lib/format";
import { navigate } from "../lib/navigation";
import { grindRecommendationForLog } from "../lib/recommendations";
import type { BrewLog } from "../types";

function parameterValue(log: BrewLog, keys: string[], fallback = "—"): string {
  const key = keys.find((candidate) => log.brewParameters[candidate] != null && log.brewParameters[candidate] !== "");
  return key ? String(log.brewParameters[key]) : fallback;
}

function brewLogMetric(log: BrewLog) {
  const dose = parameterValue(log, ["doseGrams", "coffeeGrams"]);
  const water = parameterValue(log, ["yieldGrams", "waterGrams", "waterAmount"]);
  const time = parameterValue(log, ["brewTimeSeconds", "steepTimeSeconds"]);
  return {
    dose: dose === "—" ? dose : `${dose}g`,
    yield: water === "—" ? water : `${water}g`,
    time: time === "—" ? time : `${time}s`,
  };
}

export function BrewLogsPage() {
  const { brewLogs } = useData();
  const [search, setSearch] = useState("");
  const filteredLogs = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return brewLogs;
    return brewLogs.filter((log) =>
      [log.coffeeBagSnapshot.name, log.coffeeBagSnapshot.roasterCompany, log.brewMethodSnapshot.name, log.notes]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [brewLogs, search]);

  return (
    <>
      <PageHeader
        title="Brew Logs"
        eyebrow="Review past extractions and refine your technique."
        action={
          <div className="flex items-center gap-3">
            <label className="relative hidden md:block">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-neutral-400" />
              <input
                className="h-12 w-80 rounded-lg border border-transparent bg-white/80 pl-12 pr-4 text-sm text-neutral-900 outline-none transition focus:border-neutral-950 focus:ring-4 focus:ring-neutral-100"
                placeholder="Search beans, roasters..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <Button variant="secondary" className="px-4">
              <SlidersIcon className="size-5" />
            </Button>
            <Button className="gap-2" onClick={() => navigate("/brew-logs/new")}>
              <PlusIcon className="size-5" />
              New Brew Log
            </Button>
          </div>
        }
      />
      {brewLogs.length === 0 ? (
        <EmptyState title="No logs yet" body="Record brew attempts to unlock personal analytics." />
      ) : (
        <div className="grid gap-5 xl:grid-cols-3">
          {filteredLogs.map((log) => {
            const metric = brewLogMetric(log);
            const notes = log.coffeeBagSnapshot.name.split(" ").slice(0, 3);
            return (
              <button
                key={log.id}
                className="panel group flex min-h-[23rem] flex-col rounded-lg p-6 text-left transition duration-200 hover:-translate-y-0.5 hover:border-neutral-950"
                onClick={() => navigate(`/brew-logs/${log.id}`)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    <span className="chip">{log.brewMethodSnapshot.name}</span>
                    <span className="chip bg-neutral-100 text-neutral-950">{log.equipmentSnapshots[0]?.name ?? "Setup"}</span>
                  </div>
                  <StarRating rating={log.rating.overall} className="text-lg" />
                </div>
                <div className="mt-5">
                  <h2 className="text-2xl font-black leading-tight text-neutral-950">{log.coffeeBagSnapshot.name}</h2>
                  <p className="mt-2 text-lg text-neutral-600">{log.coffeeBagSnapshot.roasterCompany}</p>
                </div>
                <div className="my-6 h-px bg-neutral-100" />
                <div className="grid grid-cols-3 gap-4">
                  {[
                    ["Dose", metric.dose],
                    ["Yield", metric.yield],
                    ["Time", metric.time],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <p className="mono-label text-[0.65rem] font-bold text-neutral-400">{label}</p>
                      <p className="mt-2 font-mono text-3xl font-black text-neutral-950">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  {(log.coffeeBagSnapshot.name ? notes : ["Clean", "Bright"]).map((note) => (
                    <span className="chip" key={note}>
                      {note}
                    </span>
                  ))}
                </div>
                <div className="mt-auto flex items-center justify-between pt-6">
                  <span className="text-sm font-medium text-neutral-600">{displayDate(log.brewedAt)}</span>
                  <span className="flex items-center gap-1 font-bold text-red-500 transition group-hover:translate-x-1">
                    Details
                    <ArrowRightIcon className="size-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

export function BrewLogFormPage({ id }: { id?: string }) {
  const { user } = useAuth();
  const { brewLogs, coffeeBags, equipment } = useData();
  const existing = id ? brewLogs.find((log) => log.id === id) : undefined;

  async function handleSubmit(input: BrewLogInput) {
    if (!user) return;
    if (existing) await updateBrewLog(existing.id, input);
    else await createBrewLog(input, user.uid);
    navigate("/brew-logs");
  }

  if (id && !existing) return <EmptyState title="Brew log not found" action={<Button onClick={() => navigate("/brew-logs")}>Back</Button>} />;
  if (coffeeBags.length === 0 || equipment.length === 0) {
    return (
      <>
        <PageHeader title="New Brew Log" eyebrow="Prep required" />
        <EmptyState
          title="Add coffee and equipment first"
          body="Brew logs need one coffee bag and at least one compatible equipment item."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button className="gap-2" onClick={() => navigate("/coffee-bags/new")}>
                <PlusIcon className="size-5" />
                Add Coffee Bag
              </Button>
              <Button variant="secondary" onClick={() => navigate("/equipment/new")}>
                <PlusIcon className="size-5" />
                Add Equipment
              </Button>
            </div>
          }
        />
      </>
    );
  }

  return (
    <>
      <PageHeader title={existing ? "Edit Brew Log" : "New Brew Log"} eyebrow="Cup-specific ratings only" />
      <Panel>
        <BrewLogForm brewLog={existing} onSubmit={handleSubmit} submitLabel={existing ? "Update Brew Log" : "Save Brew Log"} />
      </Panel>
    </>
  );
}

export function BrewLogDetailPage({ id }: { id: string }) {
  const { brewLogs, brewMethods } = useData();
  const log = brewLogs.find((item) => item.id === id);

  if (!log) return <EmptyState title="Brew log not found" action={<Button onClick={() => navigate("/brew-logs")}>Back</Button>} />;
  const method = brewMethods.find((item) => item.id === log.brewMethodId);
  const recommendation = grindRecommendationForLog(log, method);

  async function remove() {
    if (!log) return;
    if (window.confirm("Delete this brew log?")) {
      await deleteBrewLog(log.id);
      navigate("/brew-logs");
    }
  }

  return (
    <>
      <PageHeader
        title={log.coffeeBagSnapshot.name}
        eyebrow={`${log.brewMethodSnapshot.name} - ${displayDate(log.brewedAt)}`}
        action={
          <>
            <Button variant="secondary" onClick={() => navigate(`/brew-logs/${log.id}/edit`)}>
              Edit
            </Button>
            <Button variant="destructive" onClick={remove}>
              Delete
            </Button>
          </>
        }
      />
      <Grid>
        <StatBlock label="Overall" value={formatAverage(log.rating.overall)} />
        <StatBlock label="Equipment" value={plural(log.equipmentSnapshots.length, "item")} detail={log.equipmentSnapshots.map((item) => item.name).join(", ")} />
        <StatBlock label="Roast" value={log.coffeeBagSnapshot.roastLevel} detail={log.coffeeBagSnapshot.process} />
        <StatBlock label="Roaster" value={log.coffeeBagSnapshot.roasterCompany || "Unknown"} detail={log.coffeeBagSnapshot.origin} />
      </Grid>
      <Panel>
        <h2 className="text-lg font-semibold">Rating breakdown</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(ratingBreakdown([log])).map(([key, value]) => (
            <div key={key} className="rounded-lg bg-neutral-50 p-3">
              <p className="mono-label text-[0.65rem] text-neutral-500">{key}</p>
              <p className="text-xl font-semibold">{formatAverage(value)}</p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel>
        <h2 className="text-lg font-semibold">Brew parameters</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(log.brewParameters).map(([key, value]) => (
            <div key={key} className="rounded-lg bg-neutral-50 p-3">
              <p className="mono-label text-[0.65rem] text-neutral-500">{key}</p>
              <p className="font-medium">{String(value)}</p>
            </div>
          ))}
        </div>
      </Panel>
      {recommendation ? (
        <Panel>
          <p className="mono-label text-[0.7rem] text-neutral-500">Grind recommendation</p>
          <h2 className="mt-2 text-2xl font-black text-neutral-950">{recommendation.title}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-700">{recommendation.detail}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <StatBlock label="Logged output" value={`${formatAverage(recommendation.loggedOutput)}${recommendation.unit}`} />
            <StatBlock label="Ideal output" value={`${formatAverage(recommendation.targetOutput)}${recommendation.unit}`} />
            <StatBlock
              label="Target range"
              value={`${formatAverage(recommendation.minOutput)}-${formatAverage(recommendation.maxOutput)}${recommendation.unit}`}
            />
          </div>
        </Panel>
      ) : null}
      {log.notes ? (
        <Panel>
          <h2 className="text-lg font-semibold">Notes</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm text-neutral-700">{log.notes}</p>
        </Panel>
      ) : null}
    </>
  );
}

export function BrewLogMiniList({ logs }: { logs: BrewLog[] }) {
  return (
    <div className="panel divide-y divide-neutral-100 overflow-hidden rounded-lg">
      {logs.map((log) => (
        <button key={log.id} className="grid w-full gap-2 p-3 text-left transition hover:bg-neutral-50 md:grid-cols-[1fr_140px_70px]" onClick={() => navigate(`/brew-logs/${log.id}`)}>
          <span>
            <span className="block font-bold text-neutral-950">{log.coffeeBagSnapshot.name}</span>
            <span className="text-sm text-neutral-500">{log.brewMethodSnapshot.name}</span>
          </span>
          <span className="text-sm text-neutral-500">{displayDate(log.brewedAt)}</span>
          <span className="font-black text-red-500">{formatAverage(log.rating.overall)}</span>
        </button>
      ))}
    </div>
  );
}
