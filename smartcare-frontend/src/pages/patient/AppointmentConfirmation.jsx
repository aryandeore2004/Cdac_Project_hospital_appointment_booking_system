import { Navigate, useLocation, useNavigate } from "react-router-dom";
import Button from "@/components/ui/Button";
import Layout from "@/components/Layout";
import Alert from "@/components/Alert";
import { apptCode, fmtDate, fmtTime } from "@/utils/format";

// Screen 05 - Appointment confirmation (receives the booked appointment via router state)
export default function AppointmentConfirmation() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const a = state?.appointment;
  if (!a) return <Navigate to="/patient/appointments" replace />;

  return (
    <Layout title="Appointment Confirmation">
      <Alert type="success">Appointment Booked Successfully</Alert>
      <dl className="my-4 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2.5 text-sm [&>dd]:break-words [&>dt]:font-medium [&>dt]:text-muted">
        <dt>Appointment ID</dt>
        <dd>{apptCode(a.appointment_id)}</dd>
        <dt>Doctor</dt>
        <dd>{a.doctor_name}</dd>
        <dt>Department</dt>
        <dd>{a.department_name}</dd>
        <dt>Date</dt>
        <dd>{fmtDate(a.appointment_date)}</dd>
        <dt>Time</dt>
        <dd>{fmtTime(a.start_time)}</dd>
        <dt>Fee</dt>
        <dd>Rs. {a.consultation_fee} (pay at hospital)</dd>
      </dl>
      <Button variant="primary" onClick={() => navigate("/patient/appointments")}>
        Go to My Appointments
      </Button>
    </Layout>
  );
}
