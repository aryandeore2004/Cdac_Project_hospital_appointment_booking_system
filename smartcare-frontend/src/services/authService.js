import api, { data } from "./api";
import { USE_MOCK } from "@/config";
import * as mock from "./mockServer";

// Reads the claims of a JWT (no signature check - the gateway does that).
const decodeJwt = (token) => {
  try {
    return JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return {};
  }
};

// Expected response:  { token, user: { user_id, name, email, role, patient_id | doctor_id | receptionist_id } }
// If the backend only returns { token }, the user is rebuilt from the JWT claims.
const normalize = (res) => {
  if (res.user) return res;
  const c = decodeJwt(res.token);
  return {
    token: res.token,
    user: {
      user_id: c.userId ?? c.user_id,
      name: c.name,
      email: c.email ?? c.sub,
      role: (c.role || "").replace("ROLE_", ""),
      patient_id: c.patientId,
      doctor_id: c.doctorId,
      receptionist_id: c.receptionistId,
    },
  };
};

export const login = (email, password) =>
  USE_MOCK
    ? mock.login(email, password)
    : data(api.post("/auth/login", { email, password })).then(normalize);

// body: { name, email, phone, date_of_birth, gender, password }
export const register = (body) =>
  USE_MOCK ? mock.register(body) : data(api.post("/auth/register", body));
