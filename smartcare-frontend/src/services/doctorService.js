// Doctor Service: DOCTOR, DEPARTMENT, DOCTOR_SCHEDULE
import api, { data } from "./api";
import { USE_MOCK } from "@/config";
import * as mock from "./mockServer";

// ----- departments -----
export const listDepartments = () =>
  USE_MOCK ? mock.listDepartments() : data(api.get("/departments"));
export const createDepartment = (body) =>
  USE_MOCK ? mock.createDepartment(body) : data(api.post("/departments", body));
export const updateDepartment = (id, body) =>
  USE_MOCK ? mock.updateDepartment(id, body) : data(api.put(`/departments/${id}`, body));
export const deleteDepartment = (id) =>
  USE_MOCK ? mock.deleteDepartment(id) : data(api.delete(`/departments/${id}`));

// ----- doctors -----
export const listDoctors = (params = {}) =>
  USE_MOCK ? mock.listDoctors(params) : data(api.get("/doctors", { params }));
export const getDoctor = (id) => (USE_MOCK ? mock.getDoctor(id) : data(api.get(`/doctors/${id}`)));
// returns { doctor, temporary_password }
export const createDoctor = (body) =>
  USE_MOCK ? mock.createDoctor(body) : data(api.post("/doctors", body));
export const updateDoctor = (id, body) =>
  USE_MOCK ? mock.updateDoctor(id, body) : data(api.put(`/doctors/${id}`, body));
export const deleteDoctor = (id) =>
  USE_MOCK ? mock.deleteDoctor(id) : data(api.delete(`/doctors/${id}`));

// ----- schedule -----
// Always 7 rows (Monday..Sunday): { day_of_week, start_time, end_time, slot_duration, is_available }
export const getSchedule = (doctorId) =>
  USE_MOCK ? mock.getSchedule(doctorId) : data(api.get(`/doctors/${doctorId}/schedule`));
export const saveSchedule = (doctorId, rows) =>
  USE_MOCK
    ? mock.saveSchedule(doctorId, rows)
    : data(api.put(`/doctors/${doctorId}/schedule`, rows));
// Free slots only: [{ start_time, end_time }]
export const getSlots = (doctorId, date) =>
  USE_MOCK
    ? mock.getSlots(doctorId, date)
    : data(api.get(`/doctors/${doctorId}/slots`, { params: { date } }));
