import { Button } from "../components/ui/Button";
import { PageHeader, Panel } from "../components/ui/Page";
import { EmptyState } from "../components/ui/Status";
import { ChartIcon, UsersIcon } from "../components/ui/Icons";
import { navigate } from "../lib/navigation";

export function CommunityPage() {
  return (
    <>
      <PageHeader
        title="Community"
        eyebrow="Public brew benchmarks are planned, while your current analytics stay personal."
        action={<Button onClick={() => navigate("/analytics")}>View Personal Analytics</Button>}
      />
      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <Panel>
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-lg bg-neutral-100 text-neutral-950">
              <UsersIcon className="size-6" />
            </span>
            <div>
              <p className="mono-label text-neutral-400">Future schema</p>
              <h2 className="text-xl font-black text-neutral-950">Opt-in public signals</h2>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-neutral-600">
            Community analytics will use public, anonymized brew logs only. Private bags, equipment notes, and personal logs remain scoped to the signed-in user.
          </p>
        </Panel>
        <Panel>
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-lg bg-neutral-100 text-neutral-950">
              <ChartIcon className="size-6" />
            </span>
            <div>
              <p className="mono-label text-neutral-400">Not live yet</p>
              <h2 className="text-xl font-black text-neutral-950">Benchmarks deferred</h2>
            </div>
          </div>
          <div className="mt-4">
            <EmptyState title="Community analytics are not implemented yet" body="The data model is ready for public brew aggregates without exposing private user data." />
          </div>
        </Panel>
      </div>
    </>
  );
}
