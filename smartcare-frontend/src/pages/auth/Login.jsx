import { ClipboardList, ShieldCheck, Stethoscope, User } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import Alert from "@/components/Alert";
import AuthShell from "@/components/AuthShell";
import FormField from "@/components/FormField";
import PasswordField from "@/components/PasswordField";
import Button from "@/components/ui/Button";
import { ROLE_HOME, USE_MOCK } from "@/config";
import { useAuth } from "@/context/AuthContext";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/mockData";
import { login as loginApi } from "@/services/authService";
import { getErrMsg } from "@/utils/format";

const ROLE_ICONS = {
  Patient: User,
  Doctor: Stethoscope,
  Receptionist: ClipboardList,
  Admin: ShieldCheck,
};

// Screen 01 - Login (all roles)
export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError("Please enter your email and password");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const data = await loginApi(form.email, form.password);
      login(data);
      navigate(ROLE_HOME[data.user.role], { replace: true });
    } catch (err) {
      setError(getErrMsg(err));
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to manage your appointments and queue."
      footer={
        <>
          <p className="mt-6 text-center text-sm text-muted">
            New patient?{" "}
            <Link
              to="/register"
              className="font-semibold text-brand-700 hover:underline dark:text-brand-300"
            >
              Create an account
            </Link>
          </p>
          <p className="mt-2 text-center text-xs text-muted">
            Doctor, receptionist and admin accounts are created by an administrator.
          </p>

          {USE_MOCK && (
            <div className="mt-8 rounded-xl border border-dashed border-line bg-surface p-4">
              <p className="mb-3 text-xs font-medium text-muted">
                Demo mode - pick a role to fill the form (password: {DEMO_PASSWORD})
              </p>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((a) => {
                  const Icon = ROLE_ICONS[a.role] || User;
                  return (
                    <Button
                      key={a.email}
                      type="button"
                      size="sm"
                      onClick={() => setForm({ email: a.email, password: DEMO_PASSWORD })}
                    >
                      <Icon className="size-3.5" aria-hidden="true" />
                      {a.role}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}
        </>
      }
    >
      <form onSubmit={submit} noValidate>
        <Alert type="success">
          {location.state?.registered && "Registration successful. Please log in."}
        </Alert>
        <Alert>{error}</Alert>
        <FormField
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={onChange}
          autoComplete="username"
          placeholder="you@example.com"
        />
        <PasswordField
          label="Password"
          name="password"
          value={form.password}
          onChange={onChange}
          autoComplete="current-password"
        />
        <Button variant="primary" size="lg" block loading={busy}>
          {busy ? "Logging in..." : "Log in"}
        </Button>
      </form>
    </AuthShell>
  );
}
