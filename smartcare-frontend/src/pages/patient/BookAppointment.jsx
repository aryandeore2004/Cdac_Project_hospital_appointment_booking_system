import { useState } from "react";
import Button from "@/components/ui/Button";
import { PageTitle } from "@/components/ui/Typography";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import FormField from "@/components/FormField";
import SlotSelect from "@/components/SlotSelect";
import Alert from "@/components/Alert";
import useFetch from "@/hooks/useFetch";
import useForm from "@/hooks/useForm";
import { listDepartments, listDoctors, getSlots } from "@/services/doctorService";
import { bookAppointment } from "@/services/appointmentService";
import { getErrMsg, todayISO } from "@/utils/format";

// Screen 04 - Book appointment
export default function BookAppointment() {
  const navigate = useNavigate();
  const { values: f, setValues } = useForm({
    department_id: "",
    doctor_id: "",
    appointment_date: todayISO(),
    start_time: "",
    reason: "",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const deps = useFetch(listDepartments);
  const docs = useFetch(
    () => (f.department_id ? listDoctors({ department_id: f.department_id }) : Promise.resolve([])),
    [f.department_id],
  );
  const ready = !!(f.doctor_id && f.appointment_date);
  const slots = useFetch(
    () => (ready ? getSlots(f.doctor_id, f.appointment_date) : Promise.resolve([])),
    [f.doctor_id, f.appointment_date],
  );

  // Changing department / doctor / date invalidates the chosen doctor / slot.
  const change = (e) => {
    const { name, value } = e.target;
    const reset = {
      department_id: { doctor_id: "", start_time: "" },
      doctor_id: { start_time: "" },
      appointment_date: { start_time: "" },
    };
    setValues((v) => ({ ...v, [name]: value, ...(reset[name] || {}) }));
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!f.department_id) e.department_id = "Select a department";
    if (!f.doctor_id) e.doctor_id = "Select a doctor";
    if (!f.appointment_date) e.appointment_date = "Select a date";
    if (!f.start_time) e.start_time = "Select a time slot";
    if (!f.reason.trim()) e.reason = "Please enter the reason for the visit";
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setError("");
    try {
      const appointment = await bookAppointment({
        doctor_id: Number(f.doctor_id),
        appointment_date: f.appointment_date,
        start_time: f.start_time,
        reason: f.reason.trim(),
      });
      navigate("/patient/confirmation", { state: { appointment } });
    } catch (err) {
      setError(getErrMsg(err));
      setBusy(false);
      slots.reload(); // the slot may have just been taken
    }
  };

  return (
    <Layout title="Patient - Book Appointment">
      <PageTitle>Book Appointment</PageTitle>
      <form
        className="max-w-2xl rounded-2xl border border-line bg-surface p-5 shadow-sm sm:grid sm:grid-cols-2 sm:gap-x-4 sm:p-6"
        onSubmit={submit}
        noValidate
      >
        <Alert className="sm:col-span-2">{error || deps.error || docs.error}</Alert>
        <FormField
          as="select"
          label="Department"
          name="department_id"
          value={f.department_id}
          onChange={change}
          placeholder="Select department"
          error={errors.department_id}
          options={(deps.data || []).map((d) => ({ value: d.department_id, label: d.name }))}
        />
        <FormField
          as="select"
          label="Doctor"
          name="doctor_id"
          value={f.doctor_id}
          onChange={change}
          placeholder={f.department_id ? "Select doctor" : "Select a department first"}
          disabled={!f.department_id}
          error={errors.doctor_id}
          options={(docs.data || []).map((d) => ({ value: d.doctor_id, label: d.name }))}
        />
        <FormField
          label="Date"
          name="appointment_date"
          type="date"
          min={todayISO()}
          value={f.appointment_date}
          onChange={change}
          error={errors.appointment_date}
        />
        <SlotSelect
          ready={ready}
          loading={slots.loading && ready}
          slots={slots.data || []}
          value={f.start_time}
          onChange={change}
          error={errors.start_time}
        />
        <FormField
          label="Reason"
          name="reason"
          className="sm:col-span-2"
          value={f.reason}
          onChange={change}
          error={errors.reason}
          placeholder="e.g. Chest discomfort"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2 sm:col-span-2">
          <Button variant="primary" disabled={busy}>
            {busy ? "Booking..." : "Confirm Booking"}
          </Button>
          <Button type="button" onClick={() => navigate("/patient/dashboard")}>
            Cancel
          </Button>
        </div>
      </form>
    </Layout>
  );
}
