import { EquipmentForm } from "../components/forms/EquipmentForm";
import { Button } from "../components/ui/Button";
import { EditIcon, PlusIcon } from "../components/ui/Icons";
import { Grid, PageHeader, Panel } from "../components/ui/Page";
import { EquipmentVisual } from "../components/ui/ProductVisual";
import { EmptyState } from "../components/ui/Status";
import { StatBlock, StatList } from "../components/ui/StatBlock";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { averageBy, averageRating } from "../lib/analytics";
import { addEquipmentToUser, createEquipment, removeEquipmentFromUser, updateEquipment, type EquipmentInput } from "../lib/firestore";
import { formatAverage, plural } from "../lib/format";
import { navigate } from "../lib/navigation";
import { BrewLogMiniList } from "./BrewLogsPage";

export function EquipmentPage() {
  const { user } = useAuth();
  const { allEquipment, equipment, brewMethods, brewLogs, userEquipmentLinks } = useData();
  const [featured, ...rest] = equipment;
  const linkedIds = new Set(userEquipmentLinks.map((link) => link.equipmentId));
  const availableEquipment = allEquipment.filter((item) => !linkedIds.has(item.id));

  async function addToMine(equipmentId: string) {
    if (!user) return;
    await addEquipmentToUser(user.uid, equipmentId);
  }

  return (
    <>
      <PageHeader
        title="My Arsenal"
        eyebrow="Manage your brewing equipment and grinders."
        action={
          <Button onClick={() => navigate("/equipment/new")}>
            <PlusIcon className="size-5" />
            Add Equipment
          </Button>
        }
      />
      {equipment.length === 0 ? (
        <EmptyState title="No equipment yet" body="Add gear and mark which brew methods it supports." />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
          {featured ? (
            <button
              className="panel group relative overflow-hidden rounded-lg p-0 text-left transition duration-200 hover:-translate-y-0.5 hover:border-neutral-950"
              onClick={() => navigate(`/equipment/${featured.id}`)}
            >
              <EquipmentVisual equipment={featured} size="large" />
              <div className="p-7">
                <div className="flex flex-wrap gap-2">
                  <span className="chip bg-neutral-100 text-neutral-950">{plural(brewLogs.filter((log) => log.equipmentIds.includes(featured.id)).length, "log")}</span>
                  <span className="chip">
                    {brewMethods.filter((method) => featured.compatibleBrewMethods.includes(method.id))[0]?.name ?? "Compatible"}
                  </span>
                </div>
              </div>
            </button>
          ) : null}
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
            {rest.map((item) => {
              const count = brewLogs.filter((log) => log.equipmentIds.includes(item.id)).length;
              const methods = brewMethods.filter((method) => item.compatibleBrewMethods.includes(method.id)).map((method) => method.name);
              return (
                <button
                  key={item.id}
                  className="panel group flex min-h-44 gap-5 rounded-lg p-6 text-left transition duration-200 hover:-translate-y-0.5 hover:border-neutral-950"
                  onClick={() => navigate(`/equipment/${item.id}`)}
                >
                  <EquipmentVisual equipment={item} size="thumb" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="mono-label text-[0.7rem] font-bold text-neutral-950">{item.equipmentType}</p>
                      <EditIcon className="size-5 text-neutral-400 transition group-hover:text-red-500" />
                    </div>
                    <h2 className="mt-4 truncate text-2xl font-black text-neutral-950">{item.name}</h2>
                    <p className="mt-2 line-clamp-2 text-neutral-600">{methods.join(", ") || "No methods"} · {plural(count, "log")}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
      <Panel>
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-neutral-950">Equipment Catalog</h2>
            <p className="mt-1 text-sm text-neutral-600">Add shared equipment to your personal setup.</p>
          </div>
        </div>
        {availableEquipment.length === 0 ? (
          <EmptyState title="No catalog equipment to add" body="Create new equipment to add it to the shared catalog and your list." />
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {availableEquipment.map((item) => {
              const methods = brewMethods.filter((method) => item.compatibleBrewMethods.includes(method.id)).map((method) => method.name);
              return (
                <div key={item.id} className="rounded-lg border border-neutral-200 bg-white p-4">
                  <p className="mono-label text-[0.7rem] font-bold text-neutral-500">{item.equipmentType}</p>
                  <div className="my-4">
                    <EquipmentVisual equipment={item} size="thumb" />
                  </div>
                  <h3 className="mt-2 text-lg font-black text-neutral-950">{item.name}</h3>
                  <p className="mt-1 text-sm text-neutral-600">{[item.brand, item.model].filter(Boolean).join(" ") || methods.join(", ")}</p>
                  <Button className="mt-4 w-full" variant="secondary" onClick={() => addToMine(item.id)}>
                    Add to My Equipment
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </>
  );
}

export function EquipmentFormPage({ id }: { id?: string }) {
  const { user } = useAuth();
  const { allEquipment } = useData();
  const existing = id ? allEquipment.find((item) => item.id === id) : undefined;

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

  async function removeFromMine() {
    if (!user) return;
    if (window.confirm("Remove this equipment from your list? The shared catalog item and existing brew logs stay intact.")) {
      await removeEquipmentFromUser(user.uid, equipmentItem.id);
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
            </>
          ) : null
        }
      />
      <div className="-mt-4 flex justify-end">
        <Button variant="outline" onClick={removeFromMine}>
          Remove from My Equipment
        </Button>
      </div>
      <Grid>
        <div className="md:col-span-2 lg:col-span-4">
          <EquipmentVisual equipment={item} />
        </div>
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
            <div key={label} className="rounded-lg bg-neutral-50 p-3">
              <dt className="mono-label text-[0.65rem] text-neutral-500">{label}</dt>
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
