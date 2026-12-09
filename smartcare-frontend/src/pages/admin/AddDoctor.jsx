import { useState } from "react";
import Button from "@/components/ui/Button";
import { PageTitle } from "@/components/ui/Typography";
import { useNavigate, useSearchParams } from "react-router-dom";
import Layout from "@/components/Layout";
import FormField from "@/components/FormField";
import Alert, { Loading } from "@/components/Alert";
import useFetch from "@/hooks/useFetch";
import useForm from "@/hooks/useForm";
import { createDoctor, getDoctor, listDepartments, updateDoctor } from "@/services/doctorService";
import { getErrMsg, isEmail, isPhone } from "@/utils/format";

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  department_id: "",
  specialization: "",
  qualification: "",
  experience: "",
  consultation_fee: "",
};

// Screen 18 - Add doctor. Also used for editing: /admin/doctors/add?edit=<doctorId>
export default function AddDoctor() {
  const [params] = useSearchParams();
  const editId = params.get("edit");
  const deps = useFetch(listDepartments);
  const doc = useFetch(() => (editId ? getDoctor(editId) : Promise.resolve(null)), [editId]);

  if (deps.loading || doc.loading)
    return (
      <Layout title="Admin - Add Doctor">
        <Loading />
      </Layout>
    );
  return (
    <Layout title={editId ? "Admin - Edit Doctor" : "Admin - Add Doctor"}>
      <Alert>{deps.error || doc.error}</Alert>
      <DoctorForm
        key={editId || "new"}
        editId={editId}
        departments={deps.data || []}
        initial={doc.data ? { ...EMPTY, ...doc.data } : EMPTY}
      />
    </Layout>
  );
}

function DoctorForm({ editId, departments, initial }) {
  const navigate = useNavigate();
  const { values: f, onChange } = useForm(initial);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!f.name.trim()) e.name = "Name is required";
    if (!editId && !isEmail(f.email)) e.email = "Enter a valid email";
    if (!isPhone(String(f.phone))) e.phone = "Phone must be 10 digits";
    if (!f.department_id) e.department_id = "Select a department";
    if (!f.specialization.trim()) e.specialization = "Specialization is required";
    if (!f.qualification.trim()) e.qualification = "Qualification is required";
    if (f.experience === "" || Number(f.experience) < 0 || Number(f.experience) > 60)
      e.experience = "Enter 0 - 60 years";
    if (f.consultation_fee === "" || Number(f.consultation_fee) <= 0)
      e.consultation_fee = "Enter a fee greater than 0";
    setErrors(e);
    if (Object.keys(e).length) return;

    setBusy(true);
    setError("");
    try {
      const body = {
        name: f.name.trim(),
        email: f.email,
        phone: f.phone,
        department_id: Number(f.department_id),
        specialization: f.specialization.trim(),
        qualification: f.qualification.trim(),
        experience: Number(f.experience),
        consultation_fee: Number(f.consultation_fee),
      };
      if (editId) {
        await updateDoctor(editId, body);
        navigate("/admin/doctors");
      } else {
        setCreated(await createDoctor(body));
      }
    } catch (err) {
      setError(getErrMsg(err));
      setBusy(false);
    }
  };

  if (created) {
    return (
      <>
        <Alert type="success">
          {created.doctor.name} was added. Temporary password:{" "}
          <strong>{created.temporary_password}</strong> (share it with the doctor; they should
          change it after first login).
        </Alert>
        <div className="mt-3 flex flex-wrap items-center gap-2 sm:col-span-2">
          <Button variant="primary" onClick={() => navigate("/admin/doctors")}>
            Back to Doctors
          </Button>
        </div>
      </>
    );
  }

  return (
    <form
      className="max-w-2xl rounded-2xl border border-line bg-surface p-5 shadow-sm sm:grid sm:grid-cols-2 sm:gap-x-4 sm:p-6"
      onSubmit={submit}
      noValidate
    >
      <PageTitle className="sm:col-span-2">{editId ? "Edit Doctor" : "Add Doctor"}</PageTitle>
      <Alert className="sm:col-span-2">{error}</Alert>
      <FormField label="Name" name="name" value={f.name} onChange={onChange} error={errors.name} />
      <FormField
        label="Email"
        name="email"
        type="email"
        value={f.email}
        onChange={onChange}
        error={errors.email}
        disabled={!!editId}
      />
      <FormField
        label="Phone"
        name="phone"
        inputMode="numeric"
        maxLength={10}
        value={f.phone}
        onChange={onChange}
        error={errors.phone}
      />
      <FormField
        as="select"
        label="Department"
        name="department_id"
        value={f.department_id}
        onChange={onChange}
        placeholder="Select department"
        error={errors.department_id}
        options={departments.map((d) => ({ value: d.department_id, label: d.name }))}
      />
      <FormField
        label="Specialization"
        name="specialization"
        value={f.specialization}
        onChange={onChange}
        error={errors.specialization}
      />
      <FormField
        label="Qualification"
        name="qualification"
        value={f.qualification}
        onChange={onChange}
        error={errors.qualification}
      />
      <FormField
        label="Experience (yrs)"
        name="experience"
        type="number"
        min="0"
        max="60"
        value={f.experience}
        onChange={onChange}
        error={errors.experience}
      />
      <FormField
        label="Fee (Rs.)"
        name="consultation_fee"
        type="number"
        min="0"
        value={f.consultation_fee}
        onChange={onChange}
        error={errors.consultation_fee}
      />
      <div className="mt-3 flex flex-wrap items-center gap-2 sm:col-span-2">
        <Button variant="primary" disabled={busy}>
          {busy ? "Saving..." : editId ? "Save Changes" : "Add Doctor"}
        </Button>
        <Button type="button" onClick={() => navigate("/admin/doctors")}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
