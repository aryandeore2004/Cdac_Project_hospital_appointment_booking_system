import { useState } from "react";
import Button from "@/components/ui/Button";
import { PageTitle } from "@/components/ui/Typography";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import FormField from "@/components/FormField";
import SlotSelect from "@/components/SlotSelect";
import Alert from "@/components/Alert";
import useFetch from "@/hooks/useFetch";
import useForm from "@/hooks/useForm";
import { useAuth } from "@/context/AuthContext";
import { listDoctors, getSlots } from "@/services/doctorService";
import { walkInBooking } from "@/services/appointmentService";
import { apptCode, fmtDate, fmtTime, getErrMsg, isPhone, todayISO } from "@/utils/format";

const GENDERS = ["Female", "Male", "Other"].map((g) => ({ value: g, label: g }));
const initial = () => ({
  name: "",
  phone: "",
  gender: "",
  date_of_birth: "",
  doctor_id: "",
  appointment_date: todayISO(),
  start_time: "",
  reason: "",
});

// Screen 13 - Walk-in patient & booking
export default function WalkIn() {
  const { user } = useAuth();
  const { values: f, setValues, reset } = useForm(initial());
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);

  const docs = useFetch(listDoctors);
  const ready = !!(f.doctor_id && f.appointment_date);
  const slots = useFetch(
    () => (ready ? getSlots(f.doctor_id, f.appointment_date) : Promise.resolve([])),
    [f.doctor_id, f.appointment_date],
  );

  const change = (e) => {
    const { name, value } = e.target;
    const clear = name === "doctor_id" || name === "appointment_date" ? { start_time: "" } : {};
    setValues((v) => ({ ...v, [name]: value, ...clear }));
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!f.name.trim()) e.name = "Full name is required";
    if (!isPhone(f.phone)) e.phone = "Phone must be 10 digits";
    if (!f.gender) e.gender = "Select gender";
    if (!f.date_of_birth) e.date_of_birth = "Date of birth is required";
    if (!f.doctor_id) e.doctor_id = "Select a doctor";
    if (!f.start_time) e.start_time = "Select a slot";
    if (!f.reason.trim()) e.reason = "Reason is required";
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setError("");
    setDone(null);
    try {
      const appt = await walkInBooking({
        ...f,
        name: f.name.trim(),
        reason: f.reason.trim(),
        doctor_id: Number(f.doctor_id),
        receptionist_id: user.receptionist_id,
      });
      setDone(appt);
      reset();
      setErrors({});
    } catch (err) {
      setError(getErrMsg(err));
      slots.reload();
    }
    setBusy(false);
  };

  return (
    <Layout title="Receptionist - Walk-in Patient & Booking">
      <PageTitle>Walk-in Patient &amp; Booking</PageTitle>
      {done && (
        <Alert type="success">
          Booked {apptCode(done.appointment_id)} for {done.patient_name} with {done.doctor_name} on{" "}
          {fmtDate(done.appointment_date)} at {fmtTime(done.start_time)}.{" "}
          <Link to="/receptionist/check-in">Go to Check-in</Link>
        </Alert>
      )}
      <form
        className="max-w-2xl rounded-2xl border border-line bg-surface p-5 shadow-sm sm:grid sm:grid-cols-2 sm:gap-x-4 sm:p-6"
        onSubmit={submit}
        noValidate
      >
        <Alert className="sm:col-span-2">{error || docs.error}</Alert>
        <FormField
          label="Full Name"
          name="name"
          value={f.name}
          onChange={change}
          error={errors.name}
        />
        <FormField
          label="Phone"
          name="phone"
          inputMode="numeric"
          maxLength={10}
          value={f.phone}
          onChange={change}
          error={errors.phone}
          hint="If this number already belongs to a patient, that patient record is used."
        />
        <div className="grid gap-x-4 sm:col-span-2 sm:grid-cols-2">
          <FormField
            as="select"
            label="Gender"
            name="gender"
            value={f.gender}
            onChange={change}
            placeholder="Select"
            options={GENDERS}
            error={errors.gender}
          />
          <FormField
            label="Date of Birth"
            name="date_of_birth"
            type="date"
            max={todayISO()}
            value={f.date_of_birth}
            onChange={change}
            error={errors.date_of_birth}
          />
        </div>
        <FormField
          as="select"
          label="Doctor"
          name="doctor_id"
          className="sm:col-span-2"
          value={f.doctor_id}
          onChange={change}
          placeholder="Select doctor"
          error={errors.doctor_id}
          options={(docs.data || []).map((d) => ({
            value: d.doctor_id,
            label: `${d.name} (${d.department_name})`,
          }))}
        />
        <FormField
          label="Date"
          name="appointment_date"
          type="date"
          min={todayISO()}
          value={f.appointment_date}
          onChange={change}
        />
        <SlotSelect
          label="Next Slot"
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
        />
        <div className="mt-3 flex flex-wrap items-center gap-2 sm:col-span-2">
          <Button variant="primary" disabled={busy}>
            {busy ? "Booking..." : "Register & Book"}
          </Button>
          <Button
            type="button"
            onClick={() => {
              reset();
              setErrors({});
              setError("");
            }}
          >
            Clear
          </Button>
        </div>
      </form>
    </Layout>
  );
}
