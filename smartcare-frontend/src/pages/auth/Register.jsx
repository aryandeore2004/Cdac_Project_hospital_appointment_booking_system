import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "@/services/authService";
import AuthShell from "@/components/AuthShell";
import FormField from "@/components/FormField";
import PasswordField from "@/components/PasswordField";
import Button from "@/components/ui/Button";
import Alert from "@/components/Alert";
import useForm from "@/hooks/useForm";
import { getErrMsg, isEmail, isPhone, todayISO } from "@/utils/format";

const GENDERS = ["Female", "Male", "Other"].map((g) => ({ value: g, label: g }));

// Screen 02 - Patient registration
export default function Register() {
  const navigate = useNavigate();
  const { values: f, onChange } = useForm({
    name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    gender: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const validate = () => {
    const e = {};
    if (!f.name.trim()) e.name = "Full name is required";
    if (!isEmail(f.email)) e.email = "Enter a valid email";
    if (!isPhone(f.phone)) e.phone = "Phone must be 10 digits";
    if (!f.date_of_birth) e.date_of_birth = "Date of birth is required";
    else if (f.date_of_birth > todayISO())
      e.date_of_birth = "Date of birth cannot be in the future";
    if (!f.gender) e.gender = "Select a gender";
    if (f.password.length < 6) e.password = "Password must be at least 6 characters";
    if (f.confirm !== f.password) e.confirm = "Passwords do not match";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setError("");
    try {
      // eslint-disable-next-line no-unused-vars
      const { confirm, ...body } = f;
      await register(body);
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError(getErrMsg(err));
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Register as a patient to book appointments online."
      footer={
        <p className="mt-6 text-center text-sm text-muted">
          Already registered?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand-700 hover:underline dark:text-brand-300"
          >
            Back to login
          </Link>
        </p>
      }
    >
      <form onSubmit={submit} noValidate>
        <Alert>{error}</Alert>
        <FormField
          label="Full Name"
          name="name"
          value={f.name}
          onChange={onChange}
          error={errors.name}
          autoComplete="name"
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          value={f.email}
          onChange={onChange}
          error={errors.email}
          autoComplete="email"
        />
        <FormField
          label="Phone"
          name="phone"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          value={f.phone}
          onChange={onChange}
          error={errors.phone}
          autoComplete="tel"
        />
        <div className="grid gap-x-4 sm:grid-cols-2">
          <FormField
            label="Date of Birth"
            name="date_of_birth"
            type="date"
            max={todayISO()}
            value={f.date_of_birth}
            onChange={onChange}
            error={errors.date_of_birth}
          />
          <FormField
            as="select"
            label="Gender"
            name="gender"
            value={f.gender}
            onChange={onChange}
            placeholder="Select"
            options={GENDERS}
            error={errors.gender}
          />
        </div>
        <PasswordField
          label="Password"
          name="password"
          value={f.password}
          onChange={onChange}
          error={errors.password}
          autoComplete="new-password"
        />
        <PasswordField
          label="Confirm Password"
          name="confirm"
          value={f.confirm}
          onChange={onChange}
          error={errors.confirm}
          autoComplete="new-password"
        />
        <Button variant="primary" size="lg" block loading={busy}>
          {busy ? "Registering..." : "Register"}
        </Button>
      </form>
    </AuthShell>
  );
}
