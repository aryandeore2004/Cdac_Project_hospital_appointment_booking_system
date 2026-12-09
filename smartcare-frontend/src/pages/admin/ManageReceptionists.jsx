import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Layout from "@/components/Layout";
import DataTable from "@/components/DataTable";
import FormField from "@/components/FormField";
import Alert, { Loading } from "@/components/Alert";
import Modal, { ConfirmModal } from "@/components/Modal";
import useFetch from "@/hooks/useFetch";
import {
  listReceptionists,
  createReceptionist,
  updateReceptionist,
  deleteReceptionist,
} from "@/services/adminService";
import { getErrMsg, isEmail, isPhone } from "@/utils/format";

const EMPTY = { name: "", email: "", phone: "" };

// Screen 20 - Manage receptionists
export default function ManageReceptionists() {
  const { data, loading, error, reload } = useFetch(listReceptionists);
  const [form, setForm] = useState(null); // null = closed; else { receptionist_id?, name, email, phone }
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [formError, setFormError] = useState("");

  const isEdit = !!form?.receptionist_id;
  const open = (r) => {
    setForm(r ? { ...r } : { ...EMPTY });
    setErrors({});
    setFormError("");
  };
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!isEdit && !isEmail(form.email)) e.email = "Enter a valid email";
    if (!isPhone(String(form.phone))) e.phone = "Phone must be 10 digits";
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setFormError("");
    try {
      if (isEdit) {
        await updateReceptionist(form.receptionist_id, { name: form.name, phone: form.phone });
        setMsg({ type: "success", text: "Receptionist updated." });
      } else {
        const res = await createReceptionist({
          name: form.name,
          email: form.email,
          phone: form.phone,
        });
        setMsg({
          type: "info",
          text: `${res.receptionist.name} added. Temporary password: ${res.temporary_password}`,
        });
      }
      setForm(null);
      await reload();
    } catch (err) {
      setFormError(getErrMsg(err));
    }
    setBusy(false);
  };

  const doDelete = async () => {
    setBusy(true);
    try {
      await deleteReceptionist(deleting.receptionist_id);
      setMsg({ type: "success", text: `${deleting.name} was deleted.` });
      await reload();
    } catch (e) {
      setMsg({ type: "error", text: getErrMsg(e) });
    }
    setBusy(false);
    setDeleting(null);
  };

  const columns = [
    { header: "ID", key: "receptionist_id" },
    { header: "Name", key: "name" },
    { header: "Email", key: "email" },
    {
      header: "Action",
      render: (r) => (
        <span className="flex gap-2">
          <Button size="sm" onClick={() => open(r)}>
            <Pencil className="size-3.5" aria-hidden="true" />
            Edit
          </Button>
          <Button
            size="sm"
            className="text-red-600 dark:text-red-400"
            onClick={() => setDeleting(r)}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Delete
          </Button>
        </span>
      ),
    },
  ];

  return (
    <Layout title="Admin - Manage Receptionists">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Button variant="primary" onClick={() => open(null)}>
          <Plus className="size-4" aria-hidden="true" />
          Add Receptionist
        </Button>
      </div>
      <Alert type={msg.type || "error"}>{msg.text || error}</Alert>
      {loading ? (
        <Loading />
      ) : (
        <DataTable
          columns={columns}
          rows={data}
          rowKey="receptionist_id"
          empty="No receptionists yet"
        />
      )}

      {form && (
        <Modal
          title={isEdit ? "Edit receptionist" : "Add receptionist"}
          onClose={() => setForm(null)}
        >
          <form onSubmit={save} noValidate>
            <Alert>{formError}</Alert>
            <FormField
              label="Name"
              name="name"
              value={form.name}
              onChange={onChange}
              error={errors.name}
            />
            <FormField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              error={errors.email}
              disabled={isEdit}
            />
            <FormField
              label="Phone"
              name="phone"
              inputMode="numeric"
              maxLength={10}
              value={form.phone || ""}
              onChange={onChange}
              error={errors.phone}
            />
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Button variant="primary" disabled={busy}>
                {busy ? "Saving..." : "Save"}
              </Button>
              <Button type="button" onClick={() => setForm(null)}>
                Cancel
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <ConfirmModal
          title="Delete receptionist?"
          confirmText="Delete"
          busy={busy}
          message={`Delete ${deleting.name}? Their login will be removed.`}
          onConfirm={doDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </Layout>
  );
}
