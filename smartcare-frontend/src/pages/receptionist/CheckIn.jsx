import { useState } from "react";
import { Search } from "lucide-react";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Tabs from "@/components/ui/Tabs";
import { SectionTitle } from "@/components/ui/Typography";
import Layout from "@/components/Layout";
import Alert from "@/components/Alert";
import StatusBadge from "@/components/StatusBadge";
import { searchAppointments } from "@/services/appointmentService";
import { checkIn } from "@/services/queueService";
import { apptCode, fmtDate, fmtTime, getErrMsg, todayISO, tokenCode } from "@/utils/format";

// Screen 14 - Check-in patient
export default function CheckIn() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null); // null = not searched yet
  const [selId, setSelId] = useState(null);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  const search = async (q = query) => {
    if (!q.trim()) {
      setMsg({ type: "error", text: "Enter an appointment ID or mobile number" });
      return;
    }
    setBusy(true);
    try {
      const list = await searchAppointments(q);
      setResults(list);
      // prefer a BOOKED appointment of today, then any BOOKED one
      const pick =
        list.find((a) => a.status === "BOOKED" && a.appointment_date === todayISO()) ||
        list.find((a) => a.status === "BOOKED") ||
        list[0];
      setSelId(pick?.appointment_id ?? null);
      return list;
    } catch (e) {
      setMsg({ type: "error", text: getErrMsg(e) });
    } finally {
      setBusy(false);
    }
    return null;
  };

  const onSearch = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    await search();
  };

  const sel = (results || []).find((a) => a.appointment_id === selId);

  const doCheckIn = async () => {
    setBusy(true);
    try {
      const q = await checkIn(sel.appointment_id);
      setMsg({
        type: "success",
        text: `Checked in. Token ${tokenCode(q.token_number)} is generated for ${sel.patient_name}.`,
      });
      const list = await searchAppointments(query);
      setResults(list);
    } catch (e) {
      setMsg({ type: "error", text: getErrMsg(e) });
    }
    setBusy(false);
  };

  return (
    <Layout title="Receptionist - Check-in Patient">
      <form className="mb-5 flex max-w-xl gap-2" onSubmit={onSearch}>
        <Input
          placeholder="Appointment ID (e.g. A1023) or mobile number"
          aria-label="Appointment ID or mobile number"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button variant="primary" loading={busy}>
          <Search className="size-4" aria-hidden="true" />
          Search
        </Button>
      </form>
      <Alert type={msg.type || "error"}>{msg.text}</Alert>

      {results && results.length === 0 && (
        <p className="mt-4 text-sm text-muted">No appointment found for &quot;{query}&quot;.</p>
      )}

      {results && results.length > 1 && (
        <Tabs
          value={selId}
          onChange={setSelId}
          items={results.map((a) => ({
            value: a.appointment_id,
            label: `${apptCode(a.appointment_id)} - ${fmtDate(a.appointment_date)}`,
          }))}
        />
      )}

      {sel && (
        <>
          <SectionTitle>Appointment Details</SectionTitle>
          <div className="max-w-xl rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
            <dl className="my-4 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2.5 text-sm [&>dd]:break-words [&>dt]:font-medium [&>dt]:text-muted">
              <dt>Appointment ID</dt>
              <dd>{apptCode(sel.appointment_id)}</dd>
              <dt>Patient</dt>
              <dd>{sel.patient_name}</dd>
              <dt>Doctor</dt>
              <dd>{sel.doctor_name}</dd>
              <dt>Date</dt>
              <dd>{fmtDate(sel.appointment_date)}</dd>
              <dt>Time</dt>
              <dd>{fmtTime(sel.start_time)}</dd>
              <dt>Status</dt>
              <dd>
                <StatusBadge status={sel.status} />
              </dd>
              {sel.token_number && (
                <>
                  <dt>Token</dt>
                  <dd>{tokenCode(sel.token_number)}</dd>
                </>
              )}
            </dl>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                disabled={busy || sel.status !== "BOOKED"}
                onClick={doCheckIn}
              >
                Check-in
              </Button>
              <span className="text-sm text-muted">
                {sel.status === "BOOKED"
                  ? "-> a token is generated"
                  : "Only BOOKED appointments can be checked in"}
              </span>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
