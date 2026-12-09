// Fake sample data for the dummy backend. Field names match the ER diagram
// columns exactly, so the screens keep working when the real API replaces this.
// NOTE: passwords are stored in plain text here ONLY because this is mock data.
import { DAYS, addDays, todayISO } from "@/utils/format";

export const DEMO_PASSWORD = "password123";
export const DEMO_ACCOUNTS = [
  { role: "Patient", email: "priya@sc.in" },
  { role: "Doctor", email: "rahul.sharma@sc.in" },
  { role: "Receptionist", email: "sunita@sc.in" },
  { role: "Admin", email: "admin@sc.in" },
];

export default function buildSeed() {
  const today = todayISO();
  const at = (d, t) => `${d}T${t}:00`;

  const u = (user_id, name, email, phone, role) => ({
    user_id,
    name,
    email,
    password_hash: DEMO_PASSWORD,
    phone,
    role,
    created_at: at(today, "08:00"),
  });
  const users = [
    u(1, "Admin User", "admin@sc.in", "9000000001", "ADMIN"),
    u(2, "Dr. Rahul Sharma", "rahul.sharma@sc.in", "9000000002", "DOCTOR"),
    u(3, "Dr. S. Mehta", "mehta@sc.in", "9000000003", "DOCTOR"),
    u(4, "Dr. A. Singh", "singh@sc.in", "9000000004", "DOCTOR"),
    u(5, "Dr. Neha Kulkarni", "kulkarni@sc.in", "9000000005", "DOCTOR"),
    u(6, "Sunita Rao", "sunita@sc.in", "9000000006", "RECEPTIONIST"),
    u(7, "Vikas Jadhav", "vikas@sc.in", "9000000007", "RECEPTIONIST"),
    u(8, "Priya Patil", "priya@sc.in", "9100000001", "PATIENT"),
    u(9, "Amit Kumar", "amit@sc.in", "9100000002", "PATIENT"),
    u(10, "Sneha Sharma", "sneha@sc.in", "9100000003", "PATIENT"),
    u(11, "Rohit Singh", "rohit@sc.in", "9100000004", "PATIENT"),
    u(12, "Neha Joshi", "neha@sc.in", "9100000005", "PATIENT"),
  ];

  const departments = [
    { department_id: 1, name: "Cardiology", description: "Heart and blood vessels" },
    { department_id: 2, name: "Neurology", description: "Brain and nervous system" },
    { department_id: 3, name: "Orthopedics", description: "Bones and joints" },
    { department_id: 4, name: "Pediatrics", description: "Child health" },
  ];

  const doctors = [
    {
      doctor_id: 1,
      user_id: 2,
      department_id: 1,
      specialization: "Cardiologist",
      qualification: "MD, DM Cardiology",
      experience: 8,
      consultation_fee: 500,
    },
    {
      doctor_id: 2,
      user_id: 3,
      department_id: 2,
      specialization: "Neurologist",
      qualification: "MD, DM Neurology",
      experience: 6,
      consultation_fee: 600,
    },
    {
      doctor_id: 3,
      user_id: 4,
      department_id: 3,
      specialization: "Orthopedic Surgeon",
      qualification: "MS Orthopedics",
      experience: 10,
      consultation_fee: 700,
    },
    {
      doctor_id: 4,
      user_id: 5,
      department_id: 4,
      specialization: "Pediatrician",
      qualification: "MD Pediatrics",
      experience: 5,
      consultation_fee: 400,
    },
  ];

  const receptionists = [
    { receptionist_id: 1, user_id: 6 },
    { receptionist_id: 2, user_id: 7 },
  ];

  const p = (patient_id, user_id, date_of_birth, gender, address) => ({
    patient_id,
    user_id,
    date_of_birth,
    gender,
    address,
  });
  const patients = [
    p(1, 8, "1997-03-15", "Female", "Pune"),
    p(2, 9, "1990-07-21", "Male", "Pune"),
    p(3, 10, "1994-11-02", "Female", "Mumbai"),
    p(4, 11, "1985-01-30", "Male", "Nashik"),
    p(5, 12, "1992-05-09", "Female", "Pune"),
  ];

  // Mon-Sat available, Sunday off. Dr. Sharma: 10:00-16:00 (Thu 10:00-14:00).
  const doctor_schedules = [];
  let sid = 1;
  doctors.forEach((d) =>
    DAYS.forEach((day) => {
      const on = day !== "Sunday";
      const sharma = d.doctor_id === 1;
      doctor_schedules.push({
        schedule_id: sid++,
        doctor_id: d.doctor_id,
        day_of_week: day,
        start_time: on ? (sharma ? "10:00" : "09:00") : null,
        end_time: on ? (sharma ? (day === "Thursday" ? "14:00" : "16:00") : "17:00") : null,
        slot_duration: on ? 30 : null,
        is_available: on,
      });
    }),
  );

  const ap = (
    appointment_id,
    patient_id,
    doctor_id,
    date,
    start,
    end,
    status,
    reason,
    notes = null,
  ) => ({
    appointment_id,
    patient_id,
    receptionist_id: null,
    doctor_id,
    appointment_date: date,
    start_time: start,
    end_time: end,
    status,
    reason,
    notes,
    created_at: at(addDays(today, -3), "12:00"),
  });
  const appointments = [
    ap(
      1001,
      1,
      1,
      addDays(today, -60),
      "10:00",
      "10:30",
      "COMPLETED",
      "Routine check-up",
      "Advised ECG every 6 months.",
    ),
    ap(
      1002,
      1,
      2,
      addDays(today, -40),
      "11:00",
      "11:30",
      "COMPLETED",
      "Headache",
      "Rest and hydration advised.",
    ),
    ap(
      1003,
      1,
      1,
      addDays(today, -20),
      "10:30",
      "11:00",
      "COMPLETED",
      "Follow-up",
      "Blood pressure under control.",
    ),
    ap(1020, 2, 1, today, "09:30", "10:00", "CHECKED_IN", "Chest pain"),
    ap(1021, 5, 2, today, "09:30", "10:00", "COMPLETED", "Migraine", "Medication prescribed."),
    ap(1023, 1, 1, today, "10:00", "10:30", "CHECKED_IN", "Chest discomfort"),
    ap(1024, 3, 1, today, "10:30", "11:00", "CHECKED_IN", "Palpitations"),
    ap(1025, 4, 1, today, "11:00", "11:30", "CHECKED_IN", "High blood pressure"),
    ap(1026, 5, 1, today, "11:30", "12:00", "BOOKED", "Follow-up visit"),
    ap(1027, 2, 3, today, "12:00", "12:30", "BOOKED", "Knee pain"),
    ap(1031, 1, 2, addDays(today, 7), "11:30", "12:00", "BOOKED", "Recurring headache"),
    ap(1040, 1, 3, addDays(today, 14), "09:00", "09:30", "BOOKED", "Back pain"),
  ];

  const qe = (
    queue_id,
    appointment_id,
    token_number,
    position,
    ci,
    called,
    done,
    queue_status,
  ) => ({
    queue_id,
    appointment_id,
    token_number,
    position,
    check_in_time: at(today, ci),
    called_time: called ? at(today, called) : null,
    completed_time: done ? at(today, done) : null,
    queue_status,
  });
  const queue_entries = [
    qe(1, 1020, 101, 1, "09:20", "09:40", null, "IN_ROOM"),
    qe(2, 1021, 102, 1, "09:25", "09:30", "09:50", "COMPLETED"),
    qe(3, 1023, 103, 2, "09:35", null, null, "WAITING"),
    qe(4, 1024, 104, 3, "09:50", null, null, "WAITING"),
    qe(5, 1025, 105, 4, "10:05", null, null, "WAITING"),
  ];

  return {
    seeded_on: today,
    users,
    departments,
    doctors,
    receptionists,
    patients,
    doctor_schedules,
    appointments,
    queue_entries,
  };
}
