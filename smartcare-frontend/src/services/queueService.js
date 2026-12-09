// Appointment Service: QUEUE_ENTRY
import api, { data } from "./api";
import { USE_MOCK } from "@/config";
import * as mock from "./mockServer";

export const checkIn = (appointmentId) =>
  USE_MOCK ? mock.checkIn(appointmentId) : data(api.post(`/queue/check-in/${appointmentId}`));
// Today's WAITING + IN_ROOM entries of a doctor
export const getDoctorQueue = (doctorId) =>
  USE_MOCK ? mock.getDoctorQueue(doctorId) : data(api.get(`/queue/doctor/${doctorId}`));
// Logged-in patient's queue info, or null when not checked in
export const myQueueStatus = () =>
  USE_MOCK
    ? mock.myQueueStatus()
    : data(api.get("/queue/my")).catch((e) =>
        e.response?.status === 404 ? null : Promise.reject(e),
      );
export const callPatient = (queueId) =>
  USE_MOCK ? mock.callPatient(queueId) : data(api.post(`/queue/${queueId}/call`));
export const callNext = (doctorId) =>
  USE_MOCK ? mock.callNext(doctorId) : data(api.post(`/queue/doctor/${doctorId}/call-next`));
// Finishes the visit: appointment -> COMPLETED, queue entry -> COMPLETED
export const completeVisit = (appointmentId, notes = "") =>
  USE_MOCK
    ? mock.completeVisit(appointmentId, notes)
    : data(api.post(`/appointments/${appointmentId}/complete`, { notes }));
