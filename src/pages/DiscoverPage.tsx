import { useState } from "react";
import { Button } from "../components/ui/Button";
import { PlusIcon } from "../components/ui/Icons";
import { PageHeader } from "../components/ui/Page";
import { EquipmentVisual } from "../components/ui/ProductVisual";
import { EmptyState } from "../components/ui/Status";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { addCoffeeBagToUser, addEquipmentToUser } from "../lib/firestore";
import { plural } from "../lib/format";
import { navigate } from "../lib/navigation";
import { CoffeeCatalog } from "./CoffeeBagsPage";

type DiscoverView = "coffee" | "equipment";

export function DiscoverPage() {
  const { user } = useAuth();
  const { allCoffeeBags, allEquipment, userCoffeeBagLinks, userEquipmentLinks, brewMethods } = useData();
  const [view, setView] = useState<DiscoverView>("coffee");
  const linkedCoffeeIds = new Set(userCoffeeBagLinks.map((link) => link.coffeeBagId));
  const linkedEquipmentIds = new Set(userEquipmentLinks.map((link) => link.equipmentId));
  const coffee = allCoffeeBags.filter((bag) => !linkedCoffeeIds.has(bag.id));
  const equipment = allEquipment.filter((item) => !linkedEquipmentIds.has(item.id));

  async function addCoffee(coffeeBagId: string) {
    if (!user) return;
    await addCoffeeBagToUser(user.uid, coffeeBagId, "current");
  }

  async function addEquipment(equipmentId: string) {
    if (!user) return;
    await addEquipmentToUser(user.uid, equipmentId);
  }

  if (view === "coffee") {
    return (
      <>
        <DiscoverTabs view={view} setView={setView} />
        <CoffeeCatalog
          bags={coffee}
          title="Discover Coffee"
          cardAction={(bag) => (
            <Button className="w-full" variant="secondary" onClick={() => addCoffee(bag.id)}>
              Add to My Coffee
            </Button>
          )}
        />
      </>
    );
  }

  return (
    <>
      <DiscoverTabs view={view} setView={setView} />
      <PageHeader
        title="Discover Equipment"
        eyebrow="Browse shared equipment, then add what you own to your setup."
        action={
          <Button onClick={() => navigate("/equipment/new")}>
            <PlusIcon className="size-5" />
            Add Equipment
          </Button>
        }
      />
      {equipment.length === 0 ? (
        <EmptyState title="No equipment to discover" body="You have already added everything in the shared equipment catalog." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {equipment.map((item) => {
            const methods = brewMethods.filter((method) => item.compatibleBrewMethods.includes(method.id)).map((method) => method.name);
            return (
              <article key={item.id} className="panel rounded-lg p-5">
                <button className="block w-full text-left" onClick={() => navigate(`/equipment/${item.id}`)}>
                  <EquipmentVisual equipment={item} />
                  <p className="mt-5 mono-label text-[0.7rem] font-bold text-neutral-500">{item.equipmentType}</p>
                  <h2 className="mt-2 text-2xl font-black text-neutral-950">{item.name}</h2>
                  <p className="mt-2 text-sm text-neutral-600">
                    {[item.brand, item.model].filter(Boolean).join(" ") || methods.join(", ") || "Shared equipment"}
                  </p>
                  <p className="mt-3 text-sm font-bold text-neutral-500">{plural(methods.length, "compatible method")}</p>
                </button>
                <Button className="mt-5 w-full" variant="secondary" onClick={() => addEquipment(item.id)}>
                  Add to My Equipment
                </Button>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}

function DiscoverTabs({
  view,
  setView,
}: {
  view: DiscoverView;
  setView: (view: DiscoverView) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant={view === "coffee" ? "default" : "outline"} onClick={() => setView("coffee")}>
        Coffee
      </Button>
      <Button variant={view === "equipment" ? "default" : "outline"} onClick={() => setView("equipment")}>
        Equipment
      </Button>
    </div>
  );
}
