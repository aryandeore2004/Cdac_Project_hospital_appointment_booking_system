import { Megaphone, RefreshCw, Ticket, Timer, Users } from "lucide-react";
import Layout from "@/components/Layout";
import StatCard, { StatGrid } from "@/components/StatCard";
import Button from "@/components/ui/Button";
import { PageTitle } from "@/components/ui/Typography";
import Alert, { Loading } from "@/components/Alert";
import useFetch from "@/hooks/useFetch";
import { myQueueStatus } from "@/services/queueService";
import { POLL_MS } from "@/config";
import { tokenCode } from "@/utils/format";

// Screen 07 
// Patient-facing queue status screen with periodic data synchronization.
export default function QueueStatus() {
  const { data: q, loading, error, reload } = useFetch(myQueueStatus, [], POLL_MS);

  return (
    <Layout title="Patient - Queue Status">
      <PageTitle>Queue Status</PageTitle>
      <Alert>{error}</Alert>
      {loading ? (
        <Loading />
      ) : !q ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
            <Ticket className="size-7" aria-hidden="true" />
          </span>
          <p className="text-lg font-semibold text-fg">You are not in a queue right now</p>
          <p className="max-w-sm text-sm text-muted">
            After you check in at reception on the day of your appointment, your token and live
            position appear here.
          </p>
          <Button onClick={reload}>
            <RefreshCw className="size-4" aria-hidden="true" />
            Refresh
          </Button>
        </div>
      ) : (
        <>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-700 to-brand-500 p-6 text-white shadow-lg sm:p-8">
            <div className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-white/10" />
            <p className="text-sm font-medium text-white/80">Your token number</p>
             {/* Format the backend token number for consistent UI presentation. */}
            <p className="mt-1 text-6xl font-bold tracking-tight tabular-nums sm:text-7xl">
              {tokenCode(q.token_number)}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <span className="rounded-full bg-white/15 px-3 py-1 font-semibold ring-1 ring-white/30">
                {q.queue_status === "IN_ROOM" ? "It's your turn" : q.queue_status}
              </span>
              <span className="text-white/85">{q.doctor_name}</span>
            </div>
          </div>

          <StatGrid className="mt-4">
            <StatCard
              label="Currently serving"
              icon={Megaphone}
              tone="emerald"
              value={tokenCode(q.currently_serving)}
            />
            <StatCard label="People ahead" icon={Users} tone="amber" value={q.people_ahead} />
            <StatCard
              label="Estimated wait"
              icon={Timer}
              tone="sky"
              value={q.queue_status === "IN_ROOM" ? "Now" : `${q.estimated_wait} min`}
            />
          </StatGrid>
{/* Supports immediate synchronization without waiting for the polling interval. */}
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={reload}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Refresh
            </Button>
            <p className="text-sm text-muted">
              Updates automatically every {POLL_MS / 1000} seconds.
            </p>
          </div>
        </>
      )}
    </Layout>
  );
}
