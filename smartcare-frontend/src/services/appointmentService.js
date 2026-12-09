// Appointment Service: APPOINTMENT
import api, { data } from "./api";
import { USE_MOCK } from "@/config";
import * as mock from "./mockServer";

// body: { doctor_id, appointment_date, start_time, reason }  (patient comes from the JWT)
export const bookAppointment = (body) =>
  USE_MOCK ? mock.bookAppointment(body) : data(api.post("/appointments", body));
// body: { name, phone, gender, date_of_birth, doctor_id, appointment_date, start_time, reason, receptionist_id }
export const walkInBooking = (body) =>
  USE_MOCK ? mock.walkInBooking(body) : data(api.post("/appointments/walk-in", body));
export const myAppointments = () =>
  USE_MOCK ? mock.myAppointments() : data(api.get("/appointments/my"));
export const getAppointment = (id) =>
  USE_MOCK ? mock.getAppointment(id) : data(api.get(`/appointments/${id}`));
export const doctorAppointments = (doctorId, date) =>
  USE_MOCK
    ? mock.doctorAppointments(doctorId, date)
    : data(api.get(`/appointments/doctor/${doctorId}`, { params: { date } }));
export const cancelAppointment = (id) =>
  USE_MOCK ? mock.cancelAppointment(id) : data(api.patch(`/appointments/${id}/cancel`));
// q = appointment id (e.g. "A1023" / "1023") or patient mobile number
export const searchAppointments = (q) =>
  USE_MOCK ? mock.searchAppointments(q) : data(api.get("/appointments/search", { params: { q } }));
