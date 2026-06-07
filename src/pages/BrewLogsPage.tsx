import { BrewLogForm } from "../components/forms/BrewLogForm";
import { Button } from "../components/ui/Button";
import { Grid, PageHeader, Panel } from "../components/ui/Page";
import { EmptyState } from "../components/ui/Status";
import { StatBlock } from "../components/ui/StatBlock";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { ratingBreakdown } from "../lib/analytics";
import { displayDate } from "../lib/dates";
import { createBrewLog, deleteBrewLog, updateBrewLog, type BrewLogInput } from "../lib/firestore";
import { formatAverage, plural } from "../lib/format";
import { navigate } from "../lib/navigation";
import type { BrewLog } from "../types";

export function BrewLogsPage() {
  const { brewLogs } = useData();

  return (
    <>
      <PageHeader title="Brew Logs" eyebrow="Every cup attempt" action={<Button onClick={() => navigate("/brew-logs/new")}>New Brew Log</Button>} />
      {brewLogs.length === 0 ? (
        <EmptyState title="No logs yet" body="Record brew attempts to unlock personal analytics." />
      ) : (
        <div className="overflow-hidden rounded-md border border-stone-200 bg-white">
          {brewLogs.map((log) => (
            <button
              key={log.id}
              className="grid w-full gap-2 border-b border-stone-100 p-4 text-left transition last:border-b-0 hover:bg-stone-50 md:grid-cols-[1fr_160px_120px_80px]"
              onClick={() => navigate(`/brew-logs/${log.id}`)}
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">{log.coffeeBagSnapshot.name}</span>
                <span className="text-sm text-stone-500">{log.brewMethodSnapshot.name}</span>
              </span>
              <span className="text-sm text-stone-500">{displayDate(log.brewedAt)}</span>
              <span className="text-sm capitalize text-stone-500">{log.visibility}</span>
              <span className="font-semibold">{formatAverage(log.rating.overall)}</span>
            </button>
          ))}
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
              <Button onClick={() => navigate("/coffee-bags/new")}>Add Coffee Bag</Button>
              <Button variant="secondary" onClick={() => navigate("/equipment/new")}>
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
  const { brewLogs } = useData();
  const log = brewLogs.find((item) => item.id === id);

  if (!log) return <EmptyState title="Brew log not found" action={<Button onClick={() => navigate("/brew-logs")}>Back</Button>} />;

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
            <Button variant="danger" onClick={remove}>
              Delete
            </Button>
          </>
        }
      />
      <Grid>
        <StatBlock label="Overall" value={formatAverage(log.rating.overall)} detail={log.visibility} />
        <StatBlock label="Equipment" value={plural(log.equipmentSnapshots.length, "item")} detail={log.equipmentSnapshots.map((item) => item.name).join(", ")} />
        <StatBlock label="Roast" value={log.coffeeBagSnapshot.roastLevel} detail={log.coffeeBagSnapshot.process} />
        <StatBlock label="Roaster" value={log.coffeeBagSnapshot.roasterCompany || "Unknown"} detail={log.coffeeBagSnapshot.origin} />
      </Grid>
      <Panel>
        <h2 className="text-lg font-semibold">Rating breakdown</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(ratingBreakdown([log])).map(([key, value]) => (
            <div key={key} className="rounded-md bg-stone-50 p-3">
              <p className="text-xs uppercase text-stone-500">{key}</p>
              <p className="text-xl font-semibold">{formatAverage(value)}</p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel>
        <h2 className="text-lg font-semibold">Brew parameters</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(log.brewParameters).map(([key, value]) => (
            <div key={key} className="rounded-md bg-stone-50 p-3">
              <p className="text-xs uppercase text-stone-500">{key}</p>
              <p className="font-medium">{String(value)}</p>
            </div>
          ))}
        </div>
      </Panel>
      {log.notes ? (
        <Panel>
          <h2 className="text-lg font-semibold">Notes</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm text-stone-700">{log.notes}</p>
        </Panel>
      ) : null}
    </>
  );
}

export function BrewLogMiniList({ logs }: { logs: BrewLog[] }) {
  return (
    <div className="divide-y divide-stone-100 rounded-md border border-stone-200 bg-white">
      {logs.map((log) => (
        <button key={log.id} className="grid w-full gap-2 p-3 text-left md:grid-cols-[1fr_140px_70px]" onClick={() => navigate(`/brew-logs/${log.id}`)}>
          <span>
            <span className="block font-medium">{log.coffeeBagSnapshot.name}</span>
            <span className="text-sm text-stone-500">{log.brewMethodSnapshot.name}</span>
          </span>
          <span className="text-sm text-stone-500">{displayDate(log.brewedAt)}</span>
          <span className="font-semibold">{formatAverage(log.rating.overall)}</span>
        </button>
      ))}
    </div>
  );
}
