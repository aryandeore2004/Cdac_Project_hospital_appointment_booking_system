const pad = (n) => String(n).padStart(2, "0");

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISO(new Date());
export const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + n);
  return toISO(d);
};
export const dayName = (iso) => DAYS[(new Date(`${iso}T00:00:00`).getDay() + 6) % 7];

// "2026-10-12" -> "12-10-2026"
export const fmtDate = (iso) => (iso ? iso.split("-").reverse().join("-") : "-");
// "10:00:00" or "10:00" -> "10:00"
export const t5 = (t) => (t ? String(t).slice(0, 5) : "");
// "14:30" -> "02:30 PM"
export const fmtTime = (t) => {
  if (!t) return "-";
  const [h, m] = t5(t).split(":").map(Number);
  return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
};
export const t2m = (t) => {
  const [h, m] = t5(t).split(":").map(Number);
  return h * 60 + m;
};
export const m2t = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

export const calcAge = (dob) => {
  if (!dob) return "-";
  const b = new Date(dob);
  const n = new Date();
  let age = n.getFullYear() - b.getFullYear();
  if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) age -= 1;
  return age;
};

export const apptCode = (id) => `A${id}`;
export const tokenCode = (n) => (n ? `T${n}` : "-");
export const firstName = (name = "") => name.replace(/^Dr\.?\s*/i, "").split(" ")[0];
export const getErrMsg = (e) => e?.response?.data?.message || e?.message || "Something went wrong";
export const isEmail = (s) => /^\S+@\S+\.\S+$/.test(s);
export const isPhone = (s) => /^\d{10}$/.test(s);
// ISO timestamp -> "09:35 AM" (local time)
export const fmtClock = (iso) =>
  iso ? new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "-";
