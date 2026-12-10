// ---------------------------------------------------------------------------
// DUMMY BACKEND (runs in the browser, data persisted in localStorage).
// It behaves like the future Spring Boot services: validation, business rules,
// errors with HTTP-like status codes, and JWT-like "current user" handling.
// Delete this file when the real backend is ready (set VITE_USE_MOCK=false).
// ---------------------------------------------------------------------------
import buildSeed from "@/mockData";
import { STORAGE } from "@/config";
import { DAYS, dayName, m2t, t2m, t5, todayISO } from "@/utils/format";

//key used to store mock databse in browser local storage
const KEY = "smartcare_mock_db_v1";
const PK = {
  users: "user_id",
  departments: "department_id",
  doctors: "doctor_id",
  doctor_schedules: "schedule_id",
  patients: "patient_id",
  receptionists: "receptionist_id",
  appointments: "appointment_id",
  queue_entries: "queue_id",
};
const ACTIVE = ["BOOKED", "CHECKED_IN", "COMPLETED"]; // statuses that occupy a slot
const WORKING = ["WAITING", "IN_ROOM"];
const DOCTOR_TEMP_PW = "Doctor@123";
const RECEPTIONIST_TEMP_PW = "Reception@123";

let db = (() => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.seeded_on === todayISO()) return s; // re-seed daily so "today" data stays fresh
  } catch {
    /* ignore */
  }
  return buildSeed();
})();
//Persist the updated mock database in local storage as JSON string.
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* ignore */
  }
};
export const resetMockDb = () => {
  db = buildSeed();
  save();
};
if (typeof window !== "undefined")
  window.resetSmartCareMock = () => {
    resetMockDb();
    location.reload();
  };

// ---- helpers --------------------------------------------------------------
const err = (message, status = 400) => Object.assign(new Error(message), { status });
const need = (x, msg = "Not found") => {
  if (!x) throw err(msg, 404);
  return x;
};
const find = (t, id) => db[t].find((r) => r[PK[t]] === Number(id));
const nextId = (t) => db[t].reduce((m, r) => Math.max(m, r[PK[t]]), 0) + 1;
//Retrieves the currently logged-in user's information from localStorage.
const me = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE.user));
  } catch {
    return null;
  }
};
const nowISO = () => new Date().toISOString();
//wraps mock operations in Promises to stmulate asynchronous API request.
const wrap =
  (fn) =>
  (...a) =>
    new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          const out = fn(...a);
          save();
          resolve(structuredClone(out));
        } catch (e) {
          reject(e);
        }
      }, 250);
    });

const docView = (d) => {
  const u = find("users", d.user_id);
  const dep = find("departments", d.department_id);
  return { ...d, name: u.name, email: u.email, phone: u.phone, department_name: dep?.name || "-" };
};
const queueOf = (a) => db.queue_entries.find((q) => q.appointment_id === a.appointment_id);
const apptView = (a) => {
  const p = find("patients", a.patient_id);
  const pu = find("users", p.user_id);
  const d = find("doctors", a.doctor_id);
  const du = find("users", d.user_id);
  const dep = find("departments", d.department_id);
  const q = queueOf(a);
  return {
    ...a,
    patient_name: pu.name,
    patient_phone: pu.phone,
    patient_gender: p.gender,
    patient_dob: p.date_of_birth,
    doctor_name: du.name,
    department_name: dep?.name || "-",
    consultation_fee: d.consultation_fee,
    queue_id: q?.queue_id ?? null,
    token_number: q?.token_number ?? null,
    queue_status: q?.queue_status ?? null,
  };
};
const byDateTime = (a, b) =>
  a.appointment_date.localeCompare(b.appointment_date) || a.start_time.localeCompare(b.start_time);

const sessionUser = (u) => {
  const s = { user_id: u.user_id, name: u.name, email: u.email, role: u.role };
  if (u.role === "PATIENT")
    s.patient_id = db.patients.find((p) => p.user_id === u.user_id)?.patient_id;
  if (u.role === "DOCTOR") s.doctor_id = db.doctors.find((d) => d.user_id === u.user_id)?.doctor_id;
  if (u.role === "RECEPTIONIST")
    s.receptionist_id = db.receptionists.find((r) => r.user_id === u.user_id)?.receptionist_id;
  return s;
};
const emailTaken = (email) => db.users.some((u) => u.email === email.trim().toLowerCase());

// ---- auth -----------------------------------------------------------------
export const login = wrap((email, password) => {
  const u = db.users.find((x) => x.email === String(email).trim().toLowerCase());
  if (!u || u.password_hash !== password) throw err("Invalid email or password", 401);
  const payload = btoa(JSON.stringify({ sub: u.user_id, role: u.role }));
  return { token: `mock.${payload}.signature`, user: sessionUser(u) };
});

export const register = wrap((d) => {
  if (emailTaken(d.email)) throw err("This email is already registered", 409);
  const user = {
    user_id: nextId("users"),
    name: d.name.trim(),
    email: d.email.trim().toLowerCase(),
    password_hash: d.password,
    phone: d.phone,
    role: "PATIENT",
    created_at: nowISO(),
  };
  db.users.push(user);
  db.patients.push({
    patient_id: nextId("patients"),
    user_id: user.user_id,
    date_of_birth: d.date_of_birth,
    gender: d.gender || "",
    address: d.address || "",
  });
  return { message: "Registration successful" };
});

// ---- departments ----------------------------------------------------------
export const listDepartments = wrap(() =>
  db.departments.map((d) => ({
    ...d,
    doctor_count: db.doctors.filter((x) => x.department_id === d.department_id).length,
  })),
);
const cleanName = (name) => {
  const n = String(name || "").trim();
  if (!n) throw err("Department name is required");
  return n;
};
export const createDepartment = wrap(({ name, description = "" }) => {
  const n = cleanName(name);
  if (db.departments.some((d) => d.name.toLowerCase() === n.toLowerCase()))
    throw err("Department already exists", 409);
  const d = { department_id: nextId("departments"), name: n, description };
  db.departments.push(d);
  return d;
});
export const updateDepartment = wrap((id, { name }) => {
  const d = need(find("departments", id));
  const n = cleanName(name);
  if (
    db.departments.some(
      (x) => x.department_id !== d.department_id && x.name.toLowerCase() === n.toLowerCase(),
    )
  )
    throw err("Department already exists", 409);
  d.name = n;
  return d;
});
export const deleteDepartment = wrap((id) => {
  const d = need(find("departments", id));
  if (db.doctors.some((x) => x.department_id === d.department_id))
    throw err("Cannot delete a department that still has doctors");
  db.departments = db.departments.filter((x) => x !== d);
  return {};
});

// ---- doctors & schedule ---------------------------------------------------
export const listDoctors = wrap((params = {}) =>
  db.doctors
    .filter((d) => !params.department_id || d.department_id === Number(params.department_id))
    .map(docView),
);
export const getDoctor = wrap((id) => docView(need(find("doctors", id))));

export const createDoctor = wrap((f) => {
  if (emailTaken(f.email)) throw err("This email is already registered", 409);
  need(find("departments", f.department_id), "Department not found");
  const user = {
    user_id: nextId("users"),
    name: f.name.trim(),
    email: f.email.trim().toLowerCase(),
    password_hash: DOCTOR_TEMP_PW,
    phone: f.phone,
    role: "DOCTOR",
    created_at: nowISO(),
  };
  db.users.push(user);
  const doc = {
    doctor_id: nextId("doctors"),
    user_id: user.user_id,
    department_id: Number(f.department_id),
    specialization: f.specialization,
    qualification: f.qualification,
    experience: Number(f.experience),
    consultation_fee: Number(f.consultation_fee),
  };
  db.doctors.push(doc);
  DAYS.forEach((day) => {
    const on = day !== "Sunday";
    db.doctor_schedules.push({
      schedule_id: nextId("doctor_schedules"),
      doctor_id: doc.doctor_id,
      day_of_week: day,
      start_time: on ? "09:00" : null,
      end_time: on ? "17:00" : null,
      slot_duration: on ? 30 : null,
      is_available: on,
    });
  });
  return { doctor: docView(doc), temporary_password: DOCTOR_TEMP_PW };
});
export const updateDoctor = wrap((id, f) => {
  const d = need(find("doctors", id));
  const u = find("users", d.user_id);
  u.name = f.name.trim();
  u.phone = f.phone;
  Object.assign(d, {
    department_id: Number(f.department_id),
    specialization: f.specialization,
    qualification: f.qualification,
    experience: Number(f.experience),
    consultation_fee: Number(f.consultation_fee),
  });
  return docView(d);
});
export const deleteDoctor = wrap((id) => {
  const d = need(find("doctors", id));
  if (
    db.appointments.some(
      (a) => a.doctor_id === d.doctor_id && ["BOOKED", "CHECKED_IN"].includes(a.status),
    )
  )
    throw err("Cannot delete a doctor who has upcoming appointments");
  db.doctors = db.doctors.filter((x) => x !== d);
  db.doctor_schedules = db.doctor_schedules.filter((s) => s.doctor_id !== d.doctor_id);
  db.users = db.users.filter((u) => u.user_id !== d.user_id);
  return {};
});

export const getSchedule = wrap((doctor_id) =>
  DAYS.map(
    (day) =>
      db.doctor_schedules.find(
        (s) => s.doctor_id === Number(doctor_id) && s.day_of_week === day,
      ) || {
        schedule_id: null,
        doctor_id: Number(doctor_id),
        day_of_week: day,
        start_time: null,
        end_time: null,
        slot_duration: null,
        is_available: false,
      },
  ),
);
export const saveSchedule = wrap((doctor_id, rows) => {
  const id = Number(doctor_id);
  rows.forEach((r) => {
    if (r.is_available && t2m(r.start_time) >= t2m(r.end_time))
      throw err(`${r.day_of_week}: "From" time must be before "To" time`);
  });
  db.doctor_schedules = db.doctor_schedules.filter((s) => s.doctor_id !== id);
  rows.forEach((r) => {
    db.doctor_schedules.push({
      schedule_id: nextId("doctor_schedules"),
      doctor_id: id,
      day_of_week: r.day_of_week,
      start_time: r.is_available ? t5(r.start_time) : null,
      end_time: r.is_available ? t5(r.end_time) : null,
      slot_duration: r.is_available ? Number(r.slot_duration) : null,
      is_available: !!r.is_available,
    });
  });
  return { message: "Schedule saved" };
});

const slotsFor = (doctor_id, date) => {
  const s = db.doctor_schedules.find(
    (x) => x.doctor_id === Number(doctor_id) && x.day_of_week === dayName(date),
  );
  if (!s || !s.is_available) return [];
  const taken = new Set(
    db.appointments
      .filter(
        (a) =>
          a.doctor_id === Number(doctor_id) &&
          a.appointment_date === date &&
          ACTIVE.includes(a.status),
      )
      .map((a) => a.start_time),
  );
  const out = [];
  for (let m = t2m(s.start_time); m + s.slot_duration <= t2m(s.end_time); m += s.slot_duration) {
    if (!taken.has(m2t(m))) out.push({ start_time: m2t(m), end_time: m2t(m + s.slot_duration) });
  }
  return out;
};
export const getSlots = wrap((doctor_id, date) => slotsFor(doctor_id, date));
const slotMinutes = (doctor_id, date) =>
  db.doctor_schedules.find((s) => s.doctor_id === doctor_id && s.day_of_week === dayName(date))
    ?.slot_duration || 15;

// ---- appointments ---------------------------------------------------------
const checkSlot = (d) => {
  need(find("doctors", d.doctor_id), "Doctor not found");
  if (!d.appointment_date || d.appointment_date < todayISO())
    throw err("Cannot book an appointment in the past");
  const slot = slotsFor(d.doctor_id, d.appointment_date).find((s) => s.start_time === d.start_time);
  if (!slot) throw err("This slot is no longer available. Please choose another slot.", 409);
  return slot;
};
const createAppointment = (d, patient_id, receptionist_id = null) => {
  const slot = checkSlot(d);
  const a = {
    appointment_id: nextId("appointments"),
    patient_id,
    receptionist_id,
    doctor_id: Number(d.doctor_id),
    appointment_date: d.appointment_date,
    start_time: slot.start_time,
    end_time: slot.end_time,
    status: "BOOKED",
    reason: d.reason || "",
    notes: null,
    created_at: nowISO(),
  };
  db.appointments.push(a);
  return apptView(a);
};
export const bookAppointment = wrap((d) => createAppointment(d, me().patient_id));

export const walkInBooking = wrap((d) => {
  checkSlot(d); // validate before creating any records
  const phone = d.phone.trim();
  let user = db.users.find((u) => u.phone === phone && u.role === "PATIENT");
  let patient = user && db.patients.find((p) => p.user_id === user.user_id);
  if (!patient) {
    user = {
      user_id: nextId("users"),
      name: d.name.trim(),
      email: `walkin-${phone}@smartcare.local`,
      password_hash: null,
      phone,
      role: "PATIENT",
      created_at: nowISO(),
    };
    db.users.push(user);
    patient = {
      patient_id: nextId("patients"),
      user_id: user.user_id,
      date_of_birth: d.date_of_birth || null,
      gender: d.gender || "",
      address: "",
    };
    db.patients.push(patient);
  }
  return createAppointment(d, patient.patient_id, Number(d.receptionist_id) || null);
});

export const myAppointments = wrap(() =>
  db.appointments
    .filter((a) => a.patient_id === me().patient_id)
    .sort(byDateTime)
    .map(apptView),
);
export const getAppointment = wrap((id) => apptView(need(find("appointments", id))));
export const doctorAppointments = wrap((doctor_id, date) =>
  db.appointments
    .filter((a) => a.doctor_id === Number(doctor_id) && a.appointment_date === date)
    .sort(byDateTime)
    .map(apptView),
);
export const cancelAppointment = wrap((id) => {
  const a = need(find("appointments", id));
  const u = me();
  if (u?.role === "PATIENT" && a.patient_id !== u.patient_id) throw err("Not allowed", 403);
  if (a.status !== "BOOKED") throw err("Only appointments with status BOOKED can be cancelled");
  a.status = "CANCELLED";
  return apptView(a);
});
export const searchAppointments = wrap((q) => {
  const s = String(q || "").trim();
  if (!s) return [];
  const id = s.replace(/^a/i, "");
  return db.appointments
    .filter((a) => String(a.appointment_id) === id || apptView(a).patient_phone === s)
    .sort(byDateTime)
    .map(apptView);
});

// ---- queue ----------------------------------------------------------------
const apptOfQ = (q) => find("appointments", q.appointment_id);
const sameQueue = (q, a) => {
  const b = apptOfQ(q);
  return b.doctor_id === a.doctor_id && b.appointment_date === a.appointment_date;
};
const qView = (q) => {
  const a = apptOfQ(q);
  const v = apptView(a);
  const ahead = db.queue_entries.filter(
    (x) =>
      x.queue_id !== q.queue_id &&
      WORKING.includes(x.queue_status) &&
      x.token_number < q.token_number &&
      sameQueue(x, a),
  ).length;
  return {
    ...q,
    patient_name: v.patient_name,
    doctor_id: a.doctor_id,
    doctor_name: v.doctor_name,
    appointment_date: a.appointment_date,
    people_ahead: ahead,
    estimated_wait:
      q.queue_status === "IN_ROOM" ? 0 : ahead * slotMinutes(a.doctor_id, a.appointment_date),
  };
};
const todaysQueue = (doctor_id) =>
  db.queue_entries
    .filter((q) => {
      const a = apptOfQ(q);
      return (
        a.doctor_id === Number(doctor_id) &&
        a.appointment_date === todayISO() &&
        WORKING.includes(q.queue_status)
      );
    })
    .sort(
      (a, b) =>
        (b.queue_status === "IN_ROOM") - (a.queue_status === "IN_ROOM") ||
        a.token_number - b.token_number,
    );

export const checkIn = wrap((appointment_id) => {
  const a = need(find("appointments", appointment_id));
  if (a.status !== "BOOKED") throw err(`Cannot check in: appointment status is ${a.status}`);
  if (a.appointment_date !== todayISO())
    throw err("Check-in is only possible on the appointment date");
  const today = db.queue_entries.filter((q) => apptOfQ(q).appointment_date === a.appointment_date);
  const q = {
    queue_id: nextId("queue_entries"),
    appointment_id: a.appointment_id,
    token_number: Math.max(100, ...today.map((x) => x.token_number)) + 1,
    position: today.filter((x) => WORKING.includes(x.queue_status)).length + 1,
    check_in_time: nowISO(),
    called_time: null,
    completed_time: null,
    queue_status: "WAITING",
  };
  db.queue_entries.push(q);
  a.status = "CHECKED_IN";
  return qView(q);
});

export const getDoctorQueue = wrap((doctor_id) => todaysQueue(doctor_id).map(qView));

export const myQueueStatus = wrap(() => {
  const u = me();
  const q = db.queue_entries.find((x) => {
    const a = apptOfQ(x);
    return (
      a.patient_id === u.patient_id &&
      a.appointment_date === todayISO() &&
      WORKING.includes(x.queue_status)
    );
  });
  if (!q) return null;
  const v = qView(q);
  const a = apptOfQ(q);
  const serving = db.queue_entries.find((x) => x.queue_status === "IN_ROOM" && sameQueue(x, a));
  return { ...v, currently_serving: serving?.token_number ?? null };
});

const callSync = (queue_id) => {
  const q = need(find("queue_entries", queue_id));
  if (q.queue_status !== "WAITING") throw err("This patient is not waiting in the queue");
  const a = apptOfQ(q);
  if (db.queue_entries.some((x) => x.queue_status === "IN_ROOM" && sameQueue(x, a)))
    throw err("Another patient is already in the room. Complete that consultation first.");
  q.queue_status = "IN_ROOM";
  q.called_time = nowISO();
  return qView(q);
};
export const callPatient = wrap((queue_id) => callSync(queue_id));
export const callNext = wrap((doctor_id) => {
  const next = todaysQueue(doctor_id).find((q) => q.queue_status === "WAITING");
  if (!next) throw err("No patients are waiting in the queue");
  return callSync(next.queue_id);
});
export const completeVisit = wrap((appointment_id, notes = "") => {
  const a = need(find("appointments", appointment_id));
  const q = queueOf(a);
  if (!q || q.queue_status !== "IN_ROOM")
    throw err("The patient must be called into the room first");
  if (notes) a.notes = notes;
  a.status = "COMPLETED";
  q.queue_status = "COMPLETED";
  q.completed_time = nowISO();
  return apptView(a);
});

// ---- dashboards / receptionists ------------------------------------------
export const getAdminStats = wrap(() => {
  const ta = db.appointments.filter((a) => a.appointment_date === todayISO());
  const n = (list) => ta.filter((a) => list.includes(a.status)).length;
  return {
    doctors: db.doctors.length,
    patients: db.patients.length,
    today_appointments: ta.length,
    daily_report: [
      { metric: "Total Appointments", count: ta.length },
      { metric: "Checked-in", count: n(["CHECKED_IN", "COMPLETED"]) },
      { metric: "Completed", count: n(["COMPLETED"]) },
      { metric: "Cancelled / No-show", count: n(["CANCELLED", "NO_SHOW"]) },
    ],
  };
});
export const getReceptionistStats = wrap(() => {
  const today = db.queue_entries.filter((q) => apptOfQ(q).appointment_date === todayISO());
  return {
    checked_in: today.length,
    in_queue: today.filter((q) => WORKING.includes(q.queue_status)).length,
    completed: today.filter((q) => q.queue_status === "COMPLETED").length,
    recent_checkins: [...today]
      .sort((a, b) => b.check_in_time.localeCompare(a.check_in_time))
      .slice(0, 5)
      .map((q) => {
        const v = qView(q);
        return {
          queue_id: q.queue_id,
          token_number: q.token_number,
          patient_name: v.patient_name,
          doctor_name: v.doctor_name,
          check_in_time: q.check_in_time,
        };
      }),
  };
});

const recView = (r) => {
  const u = find("users", r.user_id);
  return { ...r, name: u.name, email: u.email, phone: u.phone };
};
export const listReceptionists = wrap(() => db.receptionists.map(recView));
export const createReceptionist = wrap((f) => {
  if (emailTaken(f.email)) throw err("This email is already registered", 409);
  const user = {
    user_id: nextId("users"),
    name: f.name.trim(),
    email: f.email.trim().toLowerCase(),
    password_hash: RECEPTIONIST_TEMP_PW,
    phone: f.phone,
    role: "RECEPTIONIST",
    created_at: nowISO(),
  };
  db.users.push(user);
  const r = { receptionist_id: nextId("receptionists"), user_id: user.user_id };
  db.receptionists.push(r);
  return { receptionist: recView(r), temporary_password: RECEPTIONIST_TEMP_PW };
});
export const updateReceptionist = wrap((id, f) => {
  const r = need(find("receptionists", id));
  const u = find("users", r.user_id);
  u.name = f.name.trim();
  u.phone = f.phone;
  return recView(r);
});
export const deleteReceptionist = wrap((id) => {
  const r = need(find("receptionists", id));
  db.appointments.forEach((a) => {
    if (a.receptionist_id === r.receptionist_id) a.receptionist_id = null;
  });
  db.receptionists = db.receptionists.filter((x) => x !== r);
  db.users = db.users.filter((u) => u.user_id !== r.user_id);
  return {};
});
