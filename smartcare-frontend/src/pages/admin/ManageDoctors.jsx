import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import DataTable from "@/components/DataTable";
import Alert, { Loading } from "@/components/Alert";
import { ConfirmModal } from "@/components/Modal";
import useFetch from "@/hooks/useFetch";
import { listDoctors, deleteDoctor } from "@/services/doctorService";
import { getErrMsg } from "@/utils/format";

// Screen 17 - Manage doctors
export default function ManageDoctors() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch(listDoctors);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const doDelete = async () => {
    setBusy(true);
    try {
      await deleteDoctor(target.doctor_id);
      setMsg({ type: "success", text: `${target.name} was deleted.` });
      await reload();
    } catch (e) {
      setMsg({ type: "error", text: getErrMsg(e) });
    }
    setBusy(false);
    setTarget(null);
  };

  const columns = [
    { header: "ID", key: "doctor_id" },
    { header: "Name", key: "name" },
    { header: "Department", key: "department_name" },
    { header: "Exp", render: (d) => `${d.experience} yrs` },
    {
      header: "Action",
      render: (d) => (
        <span className="flex gap-2">
          <Button size="sm" onClick={() => navigate(`/admin/doctors/add?edit=${d.doctor_id}`)}>
            <Pencil className="size-3.5" aria-hidden="true" />
            Edit
          </Button>
          <Button size="sm" className="text-red-600 dark:text-red-400" onClick={() => setTarget(d)}>
            <Trash2 className="size-3.5" aria-hidden="true" />
            Delete
          </Button>
        </span>
      ),
    },
  ];

  return (
    <Layout title="Admin - Manage Doctors">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Button variant="primary" onClick={() => navigate("/admin/doctors/add")}>
          <Plus className="size-4" aria-hidden="true" />
          Add Doctor
        </Button>
      </div>
      <Alert type={msg.type || "error"}>{msg.text || error}</Alert>
      {loading ? (
        <Loading />
      ) : (
        <DataTable columns={columns} rows={data} rowKey="doctor_id" empty="No doctors yet" />
      )}
      {target && (
        <ConfirmModal
          title="Delete doctor?"
          confirmText="Delete"
          busy={busy}
          message={`Delete ${target.name}? Their login and weekly schedule will be removed.`}
          onConfirm={doDelete}
          onCancel={() => setTarget(null)}
        />
      )}
    </Layout>
  );
}
