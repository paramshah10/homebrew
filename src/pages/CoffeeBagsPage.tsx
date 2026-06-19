import { useMemo, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from "recharts";
import { CoffeeBagForm } from "../components/forms/CoffeeBagForm";
import { Button } from "../components/ui/Button";
import { ArrowRightIcon, ChartIcon, GlobeIcon, PlusIcon, RoasterIcon, SlidersIcon, TimerIcon, VarietyIcon } from "../components/ui/Icons";
import { PageHeader, Panel } from "../components/ui/Page";
import { CoffeeBagVisual } from "../components/ui/ProductVisual";
import { EmptyState } from "../components/ui/Status";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { averageBy, averageRating, ratingBreakdown } from "../lib/analytics";
import { displayDate } from "../lib/dates";
import {
  coffeeFilterOptions,
  coffeeMatchesFilters,
  coffeeSummary,
  emptyCoffeeFilters,
  formatLabel,
  roasterKey,
  type CoffeeFilters,
} from "../lib/catalog";
import { addCoffeeBagToUser, createCoffeeBag, updateCoffeeBag, updateUserCoffeeBagStatus, type CoffeeBagInput } from "../lib/firestore";
import { formatAverage, plural } from "../lib/format";
import { navigate } from "../lib/navigation";
import { latestGrindRecommendations } from "../lib/recommendations";
import type { BrewLog, BrewRating, CoffeeBag } from "../types";

type FilterSetter = (filters: CoffeeFilters) => void;

function countByOption(
  bags: CoffeeBag[],
  values: string[],
  match: (bag: CoffeeBag, value: string) => boolean,
) {
  return values.map((value) => ({
    value,
    label: formatLabel(value),
    count: bags.filter((bag) => match(bag, value)).length,
  }));
}

function toggleFilterValue(values: string[], value: string) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function FilterDropdown({
  label,
  values,
  options,
  onToggle,
}: {
  label: string;
  values: string[];
  options: { value: string; label: string; count: number }[];
  onToggle: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const Icon = open ? ChevronUp : ChevronDown;

  return (
    <div className="border-t border-neutral-200">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-4 py-7 text-left text-xl font-medium text-neutral-700"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
      >
        <span>
          {label}
          {values.length > 0 ? <span className="ml-2 text-sm font-bold text-red-500">{values.length}</span> : null}
        </span>
        <Icon className="size-5 shrink-0 stroke-[1.8]" />
      </button>
      <div
        className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-500 ease-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="min-h-0">
          <div className="grid gap-4 pb-7">
            {options.map((option) => {
              const checked = values.includes(option.value);
              return (
                <label key={option.value} className="grid cursor-pointer grid-cols-[1.5rem_1fr_auto] items-center gap-4 pl-4 text-lg text-neutral-700">
                  <input
                    type="checkbox"
                    className="size-5 appearance-none border border-neutral-300 bg-white checked:border-neutral-950 checked:bg-neutral-950 checked:shadow-[inset_0_0_0_4px_white] focus:outline-none focus:ring-4 focus:ring-neutral-100"
                    checked={checked}
                    onChange={() => onToggle(option.value)}
                    tabIndex={open ? 0 : -1}
                  />
                  <span>{option.label}</span>
                  <span className="text-base text-neutral-500">{option.count}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function CoffeeFilterRail({
  bags,
  filters,
  setFilters,
  showRoaster = true,
}: {
  bags: CoffeeBag[];
  filters: CoffeeFilters;
  setFilters: FilterSetter;
  showRoaster?: boolean;
}) {
  const options = coffeeFilterOptions(bags);
  const set = (patch: Partial<CoffeeFilters>) => setFilters({ ...filters, ...patch });
  const roastOptions = countByOption(bags, ["light", "medium-light", "medium", "medium-dark", "dark"], (bag, value) => bag.roastLevel === value);
  const originTypeOptions = options.originTypes.map((value) => ({
    value,
    label: formatLabel(value),
    count: bags.filter((bag) => bag.origin === value).length,
  }));
  const countryRegionOptions = options.countryRegions.map((value) => ({
    value,
    label: value,
    count: bags.filter((bag) => bag.countryRegion === value).length,
  }));
  const processOptions = countByOption(bags, options.processes, (bag, value) => bag.process === value);
  const beanTypeOptions = countByOption(bags, options.beanTypes, (bag, value) => bag.beanType === value);
  const roasterOptions = options.roasters.map((value) => ({
    value: roasterKey(value),
    label: value,
    count: bags.filter((bag) => roasterKey(bag.roasterCompany) === roasterKey(value)).length,
  }));

  return (
    <aside className="lg:sticky lg:top-8 lg:self-start">
      <div className="mb-10 flex items-start justify-between gap-4">
        <h2 className="text-xl font-normal leading-none text-neutral-700">Filter by</h2>
        <button className="pt-2 text-sm font-bold text-red-500 underline" onClick={() => setFilters(emptyCoffeeFilters)}>
          Clear
        </button>
      </div>
      <FilterDropdown
        label="Roast Level"
        values={filters.roastLevel}
        options={roastOptions}
        onToggle={(value) => set({ roastLevel: toggleFilterValue(filters.roastLevel, value) })}
      />
      <FilterDropdown
        label="Origin Type"
        values={filters.originType}
        options={originTypeOptions}
        onToggle={(value) => set({ originType: toggleFilterValue(filters.originType, value) })}
      />
      <FilterDropdown
        label="Country of Origin"
        values={filters.countryRegion}
        options={countryRegionOptions}
        onToggle={(value) => set({ countryRegion: toggleFilterValue(filters.countryRegion, value) })}
      />
      <FilterDropdown
        label="Process"
        values={filters.process}
        options={processOptions}
        onToggle={(value) => set({ process: toggleFilterValue(filters.process, value) })}
      />
      <FilterDropdown
        label="Coffee Type"
        values={filters.beanType}
        options={beanTypeOptions}
        onToggle={(value) => set({ beanType: toggleFilterValue(filters.beanType, value) })}
      />
      {showRoaster ? (
        <FilterDropdown
          label="Roaster"
          values={filters.roaster}
          options={roasterOptions}
          onToggle={(value) => set({ roaster: toggleFilterValue(filters.roaster, value) })}
        />
      ) : null}
      <div className="border-t border-neutral-200" />
    </aside>
  );
}

function CoffeeCatalogCard({ bag, logCount, action }: { bag: CoffeeBag; logCount: number; action?: ReactNode }) {
  return (
    <article className="group text-left">
      <button className="block w-full text-left" onClick={() => navigate(`/coffee-bags/${bag.id}`)}>
        <div className="relative">
          <CoffeeBagVisual bag={bag} />
          {logCount > 2 ? (
            <span className="absolute left-4 top-4 rounded-lg bg-neutral-100 px-4 py-2 text-sm font-bold text-neutral-950">Top Logged</span>
          ) : null}
        </div>
        <div className="mt-6 flex items-start justify-between gap-5">
          <div>
            <p className="mono-label text-xs font-black text-neutral-950">{bag.roasterCompany}</p>
            <h3 className="mt-3 text-md font-black text-neutral-950">{bag.name}</h3>
            <p className="mt-2 text-xs text-neutral-700">{bag.tastingNotes.slice(0, 2).map(formatLabel).join(" & ") || formatLabel(bag.process)}</p>
          </div>
          <p className="whitespace-nowrap text-md font-black text-neutral-950">{plural(logCount, "log")}</p>
        </div>
        <p className="mt-4 flex items-center gap-2 font-bold text-red-500 opacity-0 transition group-hover:opacity-100">
          Details
          <ArrowRightIcon className="size-4" />
        </p>
      </button>
      {action ? <div className="mt-4">{action}</div> : null}
    </article>
  );
}

export function CoffeeCatalog({
  bags,
  title,
  showRoasterFilter = true,
  cardAction,
  toolbar,
}: {
  bags: CoffeeBag[];
  title: string;
  showRoasterFilter?: boolean;
  cardAction?: (bag: CoffeeBag) => ReactNode;
  toolbar?: ReactNode;
}) {
  const { brewLogs } = useData();
  const [filters, setFilters] = useState<CoffeeFilters>(emptyCoffeeFilters);
  const [sort, setSort] = useState("featured");
  const filteredBags = useMemo(() => {
    const visible = bags.filter((bag) => coffeeMatchesFilters(bag, filters));
    return visible.sort((a, b) => {
      if (sort === "roaster") return a.roasterCompany.localeCompare(b.roasterCompany);
      if (sort === "roast") return a.roastLevel.localeCompare(b.roastLevel);
      return a.name.localeCompare(b.name);
    });
  }, [bags, filters, sort]);

  return (
    <>
      <PageHeader
        title={title}
        action={
          <Button onClick={() => navigate("/coffee-bags/new")}>
            <PlusIcon className="size-5" />
            Add Coffee Bag
          </Button>
        }
      />
      {toolbar ? <div className="mb-8 flex flex-wrap gap-2">{toolbar}</div> : null}
      <div className="grid gap-10 lg:grid-cols-[20rem_1fr]">
        <CoffeeFilterRail bags={bags} filters={filters} setFilters={setFilters} showRoaster={showRoasterFilter} />
        <section>
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-bold text-neutral-500">{plural(filteredBags.length, "coffee")}</p>
            <label className="flex items-center gap-3">
              <span className="flex items-center gap-2 text-lg font-black">
                <SlidersIcon className="size-5" />
                Sort
              </span>
              <select
                className="min-w-44 rounded-lg border border-neutral-300 bg-white px-4 py-3 text-base text-neutral-950 outline-none focus:border-neutral-950"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="roaster">Roaster</option>
                <option value="roast">Roast level</option>
              </select>
            </label>
          </div>
          {filteredBags.length === 0 ? (
            <EmptyState title="No coffees match these filters" body="Clear filters or add another coffee bag." />
          ) : (
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 xl:grid-cols-3">
              {filteredBags.map((bag) => (
                <CoffeeCatalogCard
                  key={bag.id}
                  bag={bag}
                  logCount={brewLogs.filter((log) => log.coffeeBagId === bag.id).length}
                  action={cardAction?.(bag)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export function CoffeeBagsPage() {
  const { user } = useAuth();
  const { currentCoffeeBags, pastCoffeeBags, brewLogs } = useData();
  const [view, setView] = useState<"current" | "past">("current");
  const bags = view === "current" ? currentCoffeeBags : pastCoffeeBags;

  async function moveToPast(coffeeBagId: string) {
    if (!user) return;
    const lastBrewedAt = brewLogs
      .filter((log) => log.coffeeBagId === coffeeBagId)
      .sort((a, b) => b.brewedAt.localeCompare(a.brewedAt))[0]?.brewedAt;
    await updateUserCoffeeBagStatus(user.uid, coffeeBagId, "past", lastBrewedAt);
  }

  async function moveToCurrent(coffeeBagId: string) {
    if (!user) return;
    await updateUserCoffeeBagStatus(user.uid, coffeeBagId, "current");
  }

  return (
    <CoffeeCatalog
      bags={bags}
      title="My Coffee"
      toolbar={
        <>
        {([
          ["current", "Currently Brewing"],
          ["past", "Brewed in the Past"],
        ] as Array<[typeof view, string]>).map(([key, label]) => (
          <Button key={key} variant={view === key ? "default" : "outline"} onClick={() => setView(key as typeof view)}>
            {label}
          </Button>
        ))}
        </>
      }
      cardAction={(bag) => {
        if (view === "current") {
          return (
            <Button className="w-full" variant="outline" onClick={() => moveToPast(bag.id)}>
              Move to Brewed Past
            </Button>
          );
        }
        return (
          <Button className="w-full" variant="outline" onClick={() => moveToCurrent(bag.id)}>
            Brew Again
          </Button>
        );
      }}
    />
  );
}

export function RoasterCoffeesPage({ roasterId }: { roasterId: string }) {
  const { allCoffeeBags } = useData();
  const roasterBags = allCoffeeBags.filter((bag) => roasterKey(bag.roasterCompany) === roasterId);
  const roasterName = roasterBags[0]?.roasterCompany ?? formatLabel(roasterId);

  return (
    <CoffeeCatalog
      bags={roasterBags}
      title={roasterName}
      showRoasterFilter={false}
    />
  );
}

export function CoffeeBagFormPage({ id }: { id?: string }) {
  const { user } = useAuth();
  const { allCoffeeBags } = useData();
  const existing = id ? allCoffeeBags.find((bag) => bag.id === id) : undefined;

  async function handleSubmit(input: CoffeeBagInput) {
    if (!user) return;
    if (existing) await updateCoffeeBag(existing.id, input);
    else await createCoffeeBag(input, user.uid);
    navigate("/coffee-bags");
  }

  if (id && !existing) return <EmptyState title="Coffee bag not found" action={<Button onClick={() => navigate("/coffee-bags")}>Back</Button>} />;

  return (
    <>
      <PageHeader title={existing ? "Edit Coffee Bag" : "Add Coffee Bag"} eyebrow="A coffee belongs under a roaster, then becomes selectable in brew logs." />
      <Panel>
        <CoffeeBagForm coffeeBag={existing} onSubmit={handleSubmit} submitLabel={existing ? "Update Coffee Bag" : "Save Coffee Bag"} />
      </Panel>
    </>
  );
}

function CoffeeMetadata({ bag }: { bag: CoffeeBag }) {
  const items = [
    { icon: RoasterIcon, label: "Roaster", value: bag.roasterCompany },
    { icon: ChartIcon, label: "Origin Type", value: formatLabel(bag.origin || "unknown") },
    { icon: GlobeIcon, label: "Region", value: bag.countryRegion || "Unknown" },
    { icon: TimerIcon, label: "Process", value: formatLabel(bag.process) },
    { icon: SlidersIcon, label: "Roast Level", value: formatLabel(bag.roastLevel) },
    { icon: VarietyIcon, label: "Variety", value: bag.variety || formatLabel(bag.beanType) },
  ];

  return (
    <div className="mt-14 grid gap-x-8 gap-y-5 border-y border-neutral-200 py-8 md:mt-20 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div key={`${item.label}-${item.value}`} className="flex items-center gap-3">
            <Icon className="size-7 shrink-0 text-neutral-950" />
            <p className="text-sm text-neutral-700">
              <span className="font-black text-neutral-950">{item.label}:</span> {item.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}

const roastOrder = ["light", "medium-light", "medium", "medium-dark", "dark"];

function RoastLevelStrip({ bag }: { bag: CoffeeBag }) {
  const active = Math.max(1, roastOrder.indexOf(bag.roastLevel) + 1);
  return (
    <div className="mt-6 flex flex-wrap items-center gap-4">
      <div className="flex gap-1.5" aria-label={`${formatLabel(bag.roastLevel)} roast`}>
        {roastOrder.map((level, index) => (
          <span key={level} className={`h-2.5 w-8 ${index < active ? "bg-[#b96f57]" : "bg-neutral-200"}`} />
        ))}
      </div>
      <div className="flex items-center gap-2">
        <p className="mono-label text-base font-black text-neutral-950">{formatLabel(bag.roastLevel)} Roast</p>
      </div>
      <span className="rounded-lg border border-neutral-300 px-4 py-2 text-sm text-neutral-950">
        {bag.origin === "blend" ? "Blends" : "Single Origin"}
      </span>
    </div>
  );
}

function BrewRadar({ breakdown }: { breakdown: Record<keyof BrewRating, number | null> }) {
  const data = (["acidity", "bitterness", "sweetness", "body", "aroma", "aftertaste"] as Array<keyof BrewRating>).map((key) => ({
    metric: formatLabel(key),
    score: breakdown[key] ?? 0,
  }));

  return (
    <div className="h-72 w-full sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="72%">
          <PolarGrid stroke="#dedede" />
          <PolarAngleAxis dataKey="metric" tick={{ fill: "#404040", fontSize: 12, fontWeight: 700 }} />
          <Tooltip formatter={(value) => formatAverage(Number(value))} />
          <Radar dataKey="score" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} strokeWidth={2} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

function CoffeeDetailSection({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section className="mx-auto w-full max-w-[1280px] border-t border-neutral-200 pt-12 md:pt-16">
      <div>
        <p className="mono-label text-xs font-black text-neutral-500">{eyebrow}</p>
        <h2 className="mt-3 font-serif text-3xl font-black leading-tight text-neutral-950 md:text-4xl">{title}</h2>
      </div>
      <div className="mt-8">{children}</div>
    </section>
  );
}

function CoffeeDetailStats({
  rows,
}: {
  rows: Array<{ label: string; value: string; detail?: string }>;
}) {
  return (
    <div className="grid border-y border-neutral-200 md:grid-cols-2 xl:grid-cols-4">
      {rows.map((row) => (
        <div key={row.label} className="border-b border-neutral-200 py-5 last:border-b-0 md:border-r md:px-5 md:first:pl-0 md:last:border-r-0 xl:border-b-0">
          <p className="mono-label text-[0.7rem] font-black text-neutral-500">{row.label}</p>
          <p className="mt-2 truncate text-xl font-black text-neutral-950 md:text-2xl">{row.value}</p>
          {row.detail ? <p className="mt-1 truncate text-sm text-neutral-500">{row.detail}</p> : null}
        </div>
      ))}
    </div>
  );
}

function BrewMethodRankList({ stats }: { stats: Array<{ id: string; label: string; average: number; count: number }> }) {
  if (stats.length === 0) return <p className="border-y border-neutral-200 py-5 text-sm text-neutral-500">No method data yet.</p>;

  return (
    <div className="divide-y divide-neutral-200 border-y border-neutral-200">
      {stats.slice(0, 5).map((stat) => (
        <div key={stat.id} className="grid gap-2 py-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="font-black text-neutral-950">{stat.label}</p>
            <p className="mono-label mt-1 text-[0.68rem] text-neutral-500">{plural(stat.count, "log")}</p>
          </div>
          <p className="text-lg font-black text-red-500">{formatAverage(stat.average)}</p>
        </div>
      ))}
    </div>
  );
}

function GrindRecommendationList({ logs }: { logs: BrewLog[] }) {
  const { brewMethods } = useData();
  const recommendations = latestGrindRecommendations(logs, brewMethods).slice(0, 3);

  if (recommendations.length === 0) return <p className="border-y border-neutral-200 py-5 text-sm text-neutral-500">No yield-based grind recommendations yet.</p>;

  return (
    <div className="divide-y divide-neutral-200 border-y border-neutral-200">
      {recommendations.map(({ log, method, recommendation }) => (
        <button
          key={`${log.id}-${method.id}`}
          className="grid w-full gap-3 py-4 text-left transition hover:bg-neutral-50 sm:grid-cols-[1fr_auto] sm:items-center sm:px-3"
          onClick={() => navigate(`/brew-logs/${log.id}`)}
        >
          <span>
            <span className="block font-black text-neutral-950">{recommendation.title}</span>
            <span className="mt-1 block text-sm leading-6 text-neutral-600">{recommendation.detail}</span>
            <span className="mono-label mt-2 block text-[0.68rem] text-neutral-500">{method.name} / {displayDate(log.brewedAt)}</span>
          </span>
          <span className="text-sm font-black text-red-500">
            {formatAverage(recommendation.loggedOutput)}{recommendation.unit} / {formatAverage(recommendation.targetOutput)}{recommendation.unit}
          </span>
        </button>
      ))}
    </div>
  );
}

function CoffeeBrewLogList({ logs, emptyTitle }: { logs: BrewLog[]; emptyTitle: string }) {
  if (logs.length === 0) return <EmptyState title={emptyTitle} />;

  return (
    <div className="divide-y divide-neutral-200 border-y border-neutral-200">
      {logs.map((log) => (
        <button
          key={log.id}
          className="grid w-full gap-3 py-4 text-left transition hover:bg-neutral-50 sm:grid-cols-[1fr_auto] sm:items-center sm:px-3"
          onClick={() => navigate(`/brew-logs/${log.id}`)}
        >
          <span className="min-w-0">
            <span className="block truncate font-black text-neutral-950">{log.coffeeBagSnapshot.name}</span>
            <span className="mt-1 block text-sm text-neutral-500">{log.brewMethodSnapshot.name} / {displayDate(log.brewedAt)}</span>
          </span>
          <span className="text-lg font-black text-red-500">{formatAverage(log.rating.overall)}</span>
        </button>
      ))}
    </div>
  );
}

export function CoffeeBagDetailPage({ id }: { id: string }) {
  const { user } = useAuth();
  const { allCoffeeBags, userCoffeeBagLinks, brewLogs } = useData();
  const bag = allCoffeeBags.find((item) => item.id === id);

  if (!bag) return <EmptyState title="Coffee bag not found" action={<Button onClick={() => navigate("/coffee-bags")}>Back</Button>} />;

  const coffeeBag = bag;
  const logs = brewLogs.filter((log) => log.coffeeBagId === bag.id);
  const avg = averageRating(logs);
  const breakdown = ratingBreakdown(logs);
  const bestMethods = averageBy(logs, (log) => ({ id: log.brewMethodId, label: log.brewMethodSnapshot.name }));
  const topLogs = [...logs].sort((a, b) => b.rating.overall - a.rating.overall).slice(0, 5);
  const canEdit = user?.uid === bag.createdByUserId;
  const userLink = userCoffeeBagLinks.find((link) => link.coffeeBagId === bag.id);
  const summary = coffeeSummary(bag);

  async function addToMine() {
    if (!user) return;
    await addCoffeeBagToUser(user.uid, coffeeBag.id, "current");
  }

  async function moveToPast() {
    if (!user) return;
    const lastBrewedAt = logs.sort((a, b) => b.brewedAt.localeCompare(a.brewedAt))[0]?.brewedAt;
    await updateUserCoffeeBagStatus(user.uid, coffeeBag.id, "past", lastBrewedAt);
  }

  async function moveToCurrent() {
    if (!user) return;
    await updateUserCoffeeBagStatus(user.uid, coffeeBag.id, "current");
  }

  return (
    <>
      <div className="mx-auto w-full max-w-[1280px]">
        <div className="text-sm font-semibold text-neutral-600">
          <button onClick={() => navigate("/dashboard")}>Home</button>
          <span> / </span>
          <button onClick={() => navigate("/coffee-bags")}>All Coffee</button>
          <span> / </span>
          <span className="font-black text-neutral-950">{bag.name}</span>
        </div>

        <section className="mt-16 grid items-start gap-10 sm:mt-20 lg:mt-24 lg:grid-cols-[minmax(32rem,0.95fr)_minmax(22rem,0.58fr)] xl:gap-16">
          <div>
            <CoffeeBagVisual bag={bag} size="large" />
          </div>

          <div className="max-w-[32rem] pt-1 lg:max-w-[27rem]">
            <button className="mono-label text-xs font-black text-neutral-700" onClick={() => navigate(`/roasters/${roasterKey(bag.roasterCompany)}`)}>
              {bag.roasterCompany}
            </button>
            <h1 className="mt-6 font-serif text-4xl font-black leading-[0.98] text-neutral-950 sm:text-5xl md:text-[3.45rem]">{bag.name}</h1>
            <div className="mt-6 flex items-center gap-3">
              <span className="text-xl leading-none text-red-500">{"★".repeat(avg ? Math.round(avg / 2) : 0)}{"☆".repeat(avg ? 5 - Math.round(avg / 2) : 5)}</span>
              <span className="text-base text-neutral-700">{plural(logs.length, "review")}</span>
            </div>
            <RoastLevelStrip bag={bag} />
            {avg ? <p className="mt-7 text-2xl font-black text-neutral-950">{formatAverage(avg)} personal avg</p> : null}
            <p className="mt-8 text-base font-black text-neutral-950">{formatLabel(bag.beanType)}</p>
            <p className="mt-5 max-w-[26rem] text-base leading-7 text-neutral-700">
              {bag.description || summary.details}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {bag.tastingNotes.map((note) => (
                <span className="chip" key={note}>
                  {formatLabel(note)}
                </span>
              ))}
            </div>
            {canEdit ? (
              <div className="mt-10 flex flex-wrap gap-3">
                <Button variant="secondary" onClick={() => navigate(`/coffee-bags/${bag.id}/edit`)}>
                  Edit
                </Button>
              </div>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-3">
              {!userLink ? (
                <Button onClick={addToMine}>Add to My Coffee</Button>
              ) : userLink.status === "current" ? (
                <Button variant="outline" onClick={moveToPast}>Move to Brewed Past</Button>
              ) : (
                <Button variant="outline" onClick={moveToCurrent}>Brew Again</Button>
              )}
            </div>
          </div>
        </section>

        <CoffeeMetadata bag={bag} />
      </div>

      <CoffeeDetailSection eyebrow="Your brewing" title="Brew Details">
        <div className="grid gap-8 xl:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1fr)]">
          <div className="cool-media rounded-lg p-4 sm:p-6">
            {avg ? <BrewRadar breakdown={breakdown} /> : <EmptyState title="No personal brew ratings yet" body="Save a brew log to see this coffee's rating shape." />}
          </div>
          <div className="grid content-start gap-8">
            <CoffeeDetailStats
              rows={[
                ...(avg ? [{ label: "Personal average", value: formatAverage(avg), detail: plural(logs.length, "log") }] : []),
                { label: "Best method", value: bestMethods[0]?.label ?? "No data", detail: bestMethods[0] ? `${formatAverage(bestMethods[0].average)} avg` : undefined },
                { label: "Roast/process", value: formatLabel(bag.roastLevel), detail: formatLabel(bag.process) },
                { label: "Bean/origin", value: formatLabel(bag.beanType), detail: bag.countryRegion || bag.origin },
              ]}
            />
            <div>
              <h3 className="mb-3 text-base font-black text-neutral-950">Best brew methods for this coffee</h3>
              <BrewMethodRankList stats={bestMethods} />
            </div>
            <div>
              <h3 className="mb-3 text-base font-black text-neutral-950">Grind recommendations</h3>
              <GrindRecommendationList logs={logs} />
            </div>
          </div>
        </div>
      </CoffeeDetailSection>

      <CoffeeDetailSection eyebrow="History" title="Brew Logs">
        <div>
          <CoffeeBrewLogList logs={logs} emptyTitle="No personal logs for this coffee yet" />
        </div>
      </CoffeeDetailSection>

      <CoffeeDetailSection eyebrow="Highlights" title="Best Rated">
        <div>
          <CoffeeBrewLogList logs={topLogs} emptyTitle="No top logs yet" />
        </div>
      </CoffeeDetailSection>
    </>
  );
}
