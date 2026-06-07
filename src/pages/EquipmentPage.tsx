import { EquipmentForm } from "../components/forms/EquipmentForm";
import { Button } from "../components/ui/Button";
import { Grid, PageHeader, Panel } from "../components/ui/Page";
import { EmptyState } from "../components/ui/Status";
import { StatBlock, StatList } from "../components/ui/StatBlock";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { averageBy, averageRating } from "../lib/analytics";
import { createEquipment, deleteEquipment, updateEquipment, type EquipmentInput } from "../lib/firestore";
import { formatAverage, plural } from "../lib/format";
import { navigate } from "../lib/navigation";
import { BrewLogMiniList } from "./BrewLogsPage";

export function EquipmentPage() {
  const { equipment, brewMethods, brewLogs } = useData();

  return (
    <>
      <PageHeader title="Equipment" eyebrow="Global gear database" action={<Button onClick={() => navigate("/equipment/new")}>Add Equipment</Button>} />
      {equipment.length === 0 ? (
        <EmptyState title="No equipment yet" body="Add gear and mark which brew methods it supports." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {equipment.map((item) => {
            const count = brewLogs.filter((log) => log.equipmentIds.includes(item.id)).length;
            const methods = brewMethods.filter((method) => item.compatibleBrewMethods.includes(method.id)).map((method) => method.name);
            return (
              <button key={item.id} className="rounded-md border border-stone-200 bg-white p-4 text-left shadow-sm transition hover:bg-stone-50" onClick={() => navigate(`/equipment/${item.id}`)}>
                <p className="text-lg font-semibold">{item.name}</p>
                <p className="mt-1 text-sm text-stone-500">{[item.brand, item.model].filter(Boolean).join(" ") || item.equipmentType}</p>
                <p className="mt-3 text-sm text-stone-600">{methods.join(", ") || "No methods"}</p>
                <p className="mt-3 text-xs uppercase tracking-wide text-stone-500">{plural(count, "personal log")}</p>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

export function EquipmentFormPage({ id }: { id?: string }) {
  const { user } = useAuth();
  const { equipment } = useData();
  const existing = id ? equipment.find((item) => item.id === id) : undefined;

  async function handleSubmit(input: EquipmentInput) {
    if (!user) return;
    if (existing) await updateEquipment(existing.id, input);
    else await createEquipment(input, user.uid);
    navigate("/equipment");
  }

  if (id && !existing) return <EmptyState title="Equipment not found" action={<Button onClick={() => navigate("/equipment")}>Back</Button>} />;

  return (
    <>
      <PageHeader title={existing ? "Edit Equipment" : "Add Equipment"} eyebrow="No ratings live here" />
      <Panel>
        <EquipmentForm equipment={existing} onSubmit={handleSubmit} submitLabel={existing ? "Update Equipment" : "Save Equipment"} />
      </Panel>
    </>
  );
}

export function EquipmentDetailPage({ id }: { id: string }) {
  const { user } = useAuth();
  const { equipment, brewMethods, brewLogs } = useData();
  const item = equipment.find((entry) => entry.id === id);

  if (!item) return <EmptyState title="Equipment not found" action={<Button onClick={() => navigate("/equipment")}>Back</Button>} />;

  const equipmentItem = item;
  const logs = brewLogs.filter((log) => log.equipmentIds.includes(equipmentItem.id));
  const bestCoffeeBags = averageBy(logs, (log) => ({ id: log.coffeeBagId, label: log.coffeeBagSnapshot.name }));
  const bestBrewMethods = averageBy(logs, (log) => ({ id: log.brewMethodId, label: log.brewMethodSnapshot.name }));
  const topLogs = [...logs].sort((a, b) => b.rating.overall - a.rating.overall).slice(0, 5);
  const methodNames = brewMethods.filter((method) => item.compatibleBrewMethods.includes(method.id)).map((method) => method.name);
  const canEdit = user?.uid === item.createdByUserId;

  async function remove() {
    if (window.confirm("Delete this equipment? Existing brew logs will keep their snapshots.")) {
      await deleteEquipment(equipmentItem.id);
      navigate("/equipment");
    }
  }

  return (
    <>
      <PageHeader
        title={item.name}
        eyebrow={`${item.equipmentType} - ${methodNames.join(", ") || "No compatible methods"}`}
        action={
          canEdit ? (
            <>
              <Button variant="secondary" onClick={() => navigate(`/equipment/${item.id}/edit`)}>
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
        <StatBlock label="Best coffee" value={bestCoffeeBags[0]?.label ?? "No data"} detail={bestCoffeeBags[0] ? `${formatAverage(bestCoffeeBags[0].average)} avg` : undefined} />
        <StatBlock label="Best method" value={bestBrewMethods[0]?.label ?? "No data"} detail={bestBrewMethods[0] ? `${formatAverage(bestBrewMethods[0].average)} avg` : undefined} />
        <StatBlock label="Type" value={item.equipmentType} detail={[item.brand, item.model].filter(Boolean).join(" ")} />
      </Grid>
      <Panel>
        <h2 className="text-lg font-semibold">Equipment information</h2>
        <dl className="mt-4 grid gap-3 md:grid-cols-2">
          {[
            ["Brand", item.brand || "Unknown"],
            ["Model", item.model || "Unknown"],
            ["Type", item.equipmentType],
            ["Compatible methods", methodNames.join(", ") || "None listed"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-md bg-stone-50 p-3">
              <dt className="text-xs uppercase text-stone-500">{label}</dt>
              <dd className="mt-1 font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <StatList title="Best coffee bags with this equipment" stats={bestCoffeeBags} />
        <StatList title="Best brew methods with this equipment" stats={bestBrewMethods} />
      </div>
      <Panel>
        <h2 className="text-lg font-semibold">User brew logs</h2>
        <div className="mt-4">
          {logs.length > 0 ? <BrewLogMiniList logs={logs} /> : <EmptyState title="No personal logs with this equipment yet" />}
        </div>
      </Panel>
      <Panel>
        <h2 className="text-lg font-semibold">Best-rated brew logs</h2>
        <div className="mt-4">
          {topLogs.length > 0 ? <BrewLogMiniList logs={topLogs} /> : <EmptyState title="No top logs yet" />}
        </div>
      </Panel>
    </>
  );
}
