import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Layout from "@/components/Layout";
import DataTable from "@/components/DataTable";
import FormField from "@/components/FormField";
import Alert, { Loading } from "@/components/Alert";
import Modal, { ConfirmModal } from "@/components/Modal";
import useFetch from "@/hooks/useFetch";
import {
  listDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "@/services/doctorService";
import { getErrMsg } from "@/utils/format";

// Screen 19 - Manage departments
export default function Departments() {
  const { data, loading, error, reload } = useFetch(listDepartments);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(null); // { department_id, name }
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const run = async (fn, okText) => {
    setBusy(true);
    setMsg({ type: "", text: "" });
    try {
      await fn();
      setMsg({ type: "success", text: okText });
      await reload();
      return true;
    } catch (e) {
      setMsg({ type: "error", text: getErrMsg(e) });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const add = async (e) => {
    e.preventDefault();
    if (await run(() => createDepartment({ name }), `Department "${name.trim()}" added.`))
      setName("");
  };
  const saveEdit = async (e) => {
    e.preventDefault();
    await run(
      () => updateDepartment(editing.department_id, { name: editing.name }),
      "Department updated.",
    );
    setEditing(null);
  };
  const doDelete = async () => {
    await run(
      () => deleteDepartment(deleting.department_id),
      `Department "${deleting.name}" deleted.`,
    );
    setDeleting(null);
  };

  const columns = [
    { header: "ID", key: "department_id" },
    { header: "Name", key: "name" },
    { header: "Doctors", key: "doctor_count", className: "text-center tabular-nums" },
    {
      header: "Action",
      render: (d) => (
        <span className="flex gap-2">
          <Button
            size="sm"
            onClick={() => setEditing({ department_id: d.department_id, name: d.name })}
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            Edit
          </Button>
          <Button
            size="sm"
            className="text-red-600 dark:text-red-400"
            onClick={() => setDeleting(d)}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Delete
          </Button>
        </span>
      ),
    },
  ];

  return (
    <Layout title="Admin - Manage Departments">
      <form className="mb-5 flex max-w-xl gap-2" onSubmit={add}>
        <Input
          placeholder="Department name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label="Department name"
        />
        <Button variant="primary" disabled={busy}>
          <Plus className="size-4" aria-hidden="true" />
          Add
        </Button>
      </form>
      <Alert type={msg.type || "error"}>{msg.text || error}</Alert>
      {loading ? (
        <Loading />
      ) : (
        <DataTable
          columns={columns}
          rows={data}
          rowKey="department_id"
          empty="No departments yet"
        />
      )}

      {editing && (
        <Modal title="Edit department" onClose={() => setEditing(null)}>
          <form onSubmit={saveEdit}>
            <FormField
              label="Name"
              name="dept_name"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              autoFocus
            />
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Button variant="primary" disabled={busy}>
                Save
              </Button>
              <Button type="button" onClick={() => setEditing(null)}>
                Cancel
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <ConfirmModal
          title="Delete department?"
          confirmText="Delete"
          busy={busy}
          message={`Delete "${deleting.name}"? A department that still has doctors cannot be deleted.`}
          onConfirm={doDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </Layout>
  );
}
