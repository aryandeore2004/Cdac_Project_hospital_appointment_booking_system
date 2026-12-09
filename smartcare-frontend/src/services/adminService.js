// Dashboards + receptionist management
import api, { data } from "./api";
import { USE_MOCK } from "@/config";
import * as mock from "./mockServer";

export const getAdminStats = () =>
  USE_MOCK ? mock.getAdminStats() : data(api.get("/admin/stats"));
export const getReceptionistStats = () =>
  USE_MOCK ? mock.getReceptionistStats() : data(api.get("/receptionists/stats"));

export const listReceptionists = () =>
  USE_MOCK ? mock.listReceptionists() : data(api.get("/receptionists"));
// returns { receptionist, temporary_password }
export const createReceptionist = (body) =>
  USE_MOCK ? mock.createReceptionist(body) : data(api.post("/receptionists", body));
export const updateReceptionist = (id, body) =>
  USE_MOCK ? mock.updateReceptionist(id, body) : data(api.put(`/receptionists/${id}`, body));
export const deleteReceptionist = (id) =>
  USE_MOCK ? mock.deleteReceptionist(id) : data(api.delete(`/receptionists/${id}`));
