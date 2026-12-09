import { beforeEach, describe, expect, it } from "vitest";
import { addDays, dayName, todayISO } from "@/utils/format";
import * as api from "./mockServer";

const asUser = (user) => localStorage.setItem("sc_user", JSON.stringify(user));
const nextWorkday = () => {
  let d = todayISO();
  while (dayName(d) === "Sunday") d = addDays(d, 1);
  return d;
};

describe("dummy backend business rules", () => {
  beforeEach(() => api.resetMockDb());

  it("rejects a wrong password and accepts the right one", async () => {
    await expect(api.login("priya@sc.in", "wrong")).rejects.toThrow("Invalid email or password");
    const { user } = await api.login("priya@sc.in", "password123");
    expect(user.role).toBe("PATIENT");
  });

  it("books a slot once and refuses a double booking", async () => {
    const { user } = await api.login("priya@sc.in", "password123");
    asUser(user);
    const date = nextWorkday();
    const [slot] = await api.getSlots(2, date);
    const body = {
      doctor_id: 2,
      appointment_date: date,
      start_time: slot.start_time,
      reason: "Test",
    };
    const a = await api.bookAppointment(body);
    expect(a.status).toBe("BOOKED");
    await expect(api.bookAppointment(body)).rejects.toThrow("no longer available");
    const after = await api.getSlots(2, date);
    expect(after.some((s) => s.start_time === slot.start_time)).toBe(false);
  });

  it("cancels only BOOKED appointments and frees the slot", async () => {
    const { user } = await api.login("priya@sc.in", "password123");
    asUser(user);
    const date = nextWorkday();
    const [slot] = await api.getSlots(2, date);
    const a = await api.bookAppointment({
      doctor_id: 2,
      appointment_date: date,
      start_time: slot.start_time,
      reason: "x",
    });
    await api.cancelAppointment(a.appointment_id);
    await expect(api.cancelAppointment(a.appointment_id)).rejects.toThrow("BOOKED");
    expect((await api.getSlots(2, date)).some((s) => s.start_time === slot.start_time)).toBe(true);
  });

  it("checks in with the next token and runs the queue in order", async () => {
    const q = await api.checkIn(1026); // BOOKED today in the seed data
    expect(q.token_number).toBe(106);
    await expect(api.checkIn(1026)).rejects.toThrow("CHECKED_IN");
    await expect(api.callNext(1)).rejects.toThrow("already in the room"); // T101 is IN_ROOM
    await api.completeVisit(1020, "Done");
    const next = await api.callNext(1);
    expect(next.token_number).toBe(103);
  });

  it("validates the weekly schedule", async () => {
    const rows = await api.getSchedule(1);
    expect(rows).toHaveLength(7);
    const bad = rows.map((r) =>
      r.day_of_week === "Monday" ? { ...r, start_time: "17:00", end_time: "09:00" } : r,
    );
    await expect(api.saveSchedule(1, bad)).rejects.toThrow("before");
  });
});
