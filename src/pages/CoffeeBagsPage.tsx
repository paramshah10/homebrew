import { CoffeeBagForm } from "../components/forms/CoffeeBagForm";
import { Button } from "../components/ui/Button";
import { Grid, PageHeader, Panel } from "../components/ui/Page";
import { EmptyState } from "../components/ui/Status";
import { StatBlock, StatList } from "../components/ui/StatBlock";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { averageBy, averageRating, ratingBreakdown } from "../lib/analytics";
import { createCoffeeBag, deleteCoffeeBag, updateCoffeeBag, type CoffeeBagInput } from "../lib/firestore";
import { formatAverage, plural } from "../lib/format";
import { navigate } from "../lib/navigation";
import { BrewLogMiniList } from "./BrewLogsPage";

export function CoffeeBagsPage() {
  const { coffeeBags, brewLogs } = useData();

  return (
    <>
      <PageHeader title="Coffee Bags" eyebrow="Global coffee database" action={<Button onClick={() => navigate("/coffee-bags/new")}>Add Coffee Bag</Button>} />
      {coffeeBags.length === 0 ? (
        <EmptyState title="No coffee bags yet" body="Add shared coffee bags, then reference them in brew logs." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {coffeeBags.map((bag) => {
            const count = brewLogs.filter((log) => log.coffeeBagId === bag.id).length;
            return (
              <button key={bag.id} className="rounded-md border border-stone-200 bg-white p-4 text-left shadow-sm transition hover:bg-stone-50" onClick={() => navigate(`/coffee-bags/${bag.id}`)}>
                <p className="text-lg font-semibold">{bag.name}</p>
                <p className="mt-1 text-sm text-stone-500">{bag.roasterCompany}</p>
                <p className="mt-3 text-sm text-stone-600">
                  {bag.roastLevel} / {bag.process} / {bag.beanType}
                </p>
                <p className="mt-3 text-xs uppercase tracking-wide text-stone-500">{plural(count, "personal log")}</p>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

export function CoffeeBagFormPage({ id }: { id?: string }) {
  const { user } = useAuth();
  const { coffeeBags } = useData();
  const existing = id ? coffeeBags.find((bag) => bag.id === id) : undefined;

  async function handleSubmit(input: CoffeeBagInput) {
    if (!user) return;
    if (existing) await updateCoffeeBag(existing.id, input);
    else await createCoffeeBag(input, user.uid);
    navigate("/coffee-bags");
  }

  if (id && !existing) return <EmptyState title="Coffee bag not found" action={<Button onClick={() => navigate("/coffee-bags")}>Back</Button>} />;

  return (
    <>
      <PageHeader title={existing ? "Edit Coffee Bag" : "Add Coffee Bag"} eyebrow="No ratings live here" />
      <Panel>
        <CoffeeBagForm coffeeBag={existing} onSubmit={handleSubmit} submitLabel={existing ? "Update Coffee Bag" : "Save Coffee Bag"} />
      </Panel>
    </>
  );
}

export function CoffeeBagDetailPage({ id }: { id: string }) {
  const { user } = useAuth();
  const { coffeeBags, brewLogs } = useData();
  const bag = coffeeBags.find((item) => item.id === id);

  if (!bag) return <EmptyState title="Coffee bag not found" action={<Button onClick={() => navigate("/coffee-bags")}>Back</Button>} />;

  const coffeeBag = bag;
  const logs = brewLogs.filter((log) => log.coffeeBagId === bag.id);
  const breakdown = ratingBreakdown(logs);
  const bestMethods = averageBy(logs, (log) => ({ id: log.brewMethodId, label: log.brewMethodSnapshot.name }));
  const topLogs = [...logs].sort((a, b) => b.rating.overall - a.rating.overall).slice(0, 5);
  const canEdit = user?.uid === bag.createdByUserId;

  async function remove() {
    if (window.confirm("Delete this coffee bag? Existing brew logs will keep their snapshots.")) {
      await deleteCoffeeBag(coffeeBag.id);
      navigate("/coffee-bags");
    }
  }

  return (
    <>
      <PageHeader
        title={bag.name}
        eyebrow={`${bag.roasterCompany} - ${bag.origin || "Unknown origin"}`}
        action={
          canEdit ? (
            <>
              <Button variant="secondary" onClick={() => navigate(`/coffee-bags/${bag.id}/edit`)}>
                Edit
              </Button>
              <Button variant="danger" onClick={remove}>
                Delete
              </Button>
            </>
          ) : null
        }
      />
      <Grid>
        <StatBlock label="Personal average" value={formatAverage(averageRating(logs))} detail={plural(logs.length, "log")} />
        <StatBlock label="Best method" value={bestMethods[0]?.label ?? "No data"} detail={bestMethods[0] ? `${formatAverage(bestMethods[0].average)} avg` : undefined} />
        <StatBlock label="Roast/process" value={bag.roastLevel} detail={bag.process} />
        <StatBlock label="Bean/origin" value={bag.beanType} detail={bag.countryRegion || bag.origin} />
      </Grid>
      <Panel>
        <h2 className="text-lg font-semibold">Coffee information</h2>
        <dl className="mt-4 grid gap-3 md:grid-cols-2">
          {[
            ["Roaster", bag.roasterCompany],
            ["Origin", bag.origin],
            ["Country/region", bag.countryRegion],
            ["Roast date", bag.roastDate],
            ["Tasting notes", bag.tastingNotes.join(", ") || "None listed"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-md bg-stone-50 p-3">
              <dt className="text-xs uppercase text-stone-500">{label}</dt>
              <dd className="mt-1 font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>
      <Panel>
        <h2 className="text-lg font-semibold">Rating breakdown</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(breakdown).map(([key, value]) => (
            <div key={key} className="rounded-md bg-stone-50 p-3">
              <p className="text-xs uppercase text-stone-500">{key}</p>
              <p className="text-xl font-semibold">{formatAverage(value)}</p>
            </div>
          ))}
        </div>
      </Panel>
      <StatList title="Best brew methods for this coffee" stats={bestMethods} />
      <Panel>
        <h2 className="text-lg font-semibold">User brew logs</h2>
        <div className="mt-4">
          {logs.length > 0 ? <BrewLogMiniList logs={logs} /> : <EmptyState title="No personal logs for this coffee yet" />}
        </div>
      </Panel>
      <Panel>
        <h2 className="text-lg font-semibold">Best-rated brew logs</h2>
        <div className="mt-4">
          {topLogs.length > 0 ? <BrewLogMiniList logs={topLogs} /> : <EmptyState title="No top logs yet" />}
        </div>
      </Panel>
      <Panel>
        <h2 className="text-lg font-semibold">Future community ratings</h2>
        <p className="mt-2 text-sm text-stone-600">
          Schema-ready placeholder. Future stats will read <code>coffeeBagBrewMethodStats/&lt;coffeeBagId&gt;_&lt;brewMethodId&gt;</code> and use only public brew logs with rating counts.
        </p>
      </Panel>
    </>
  );
}
