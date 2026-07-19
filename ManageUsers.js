import { useState } from "react";
import CrudManager from "../../components/admin/CrudManager";
import { usersApi } from "../../api/services";
import { useToast } from "../../context/ToastContext";

const columns = [
  { key: "userId", label: "ID" },
  { key: "firstName", label: "First Name" },
  { key: "lastName", label: "Last Name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "role", label: "Role" },
  { key: "createdAt", label: "Joined", render: (r) => new Date(r.createdAt).toLocaleDateString() },
];

const fields = [
  { name: "firstName", label: "First Name", required: true },
  { name: "lastName", label: "Last Name", required: true },
  { name: "phone", label: "Phone", required: true },
];

function RoleSwitcher({ row, reload }) {
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);

  const handleChange = async (e) => {
    const roleId = Number(e.target.value);
    setBusy(true);
    try {
      await usersApi.changeRole(row.userId, roleId);
      showToast("Role updated successfully.");
      reload();
    } catch {
      showToast("Failed to update role.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <select disabled={busy} defaultValue="" onChange={handleChange} className="inline-select">
      <option value="" disabled>Set Role...</option>
      <option value={1}>Admin</option>
      <option value={2}>User</option>
    </select>
  );
}

export default function ManageUsers() {
  const api = { getAll: usersApi.getAll, update: usersApi.update, delete: usersApi.delete };

  return (
    <CrudManager
      title="Users"
      api={api}
      columns={columns}
      fields={fields}
      idField="userId"
      extraActions={(row, reload) => <RoleSwitcher row={row} reload={reload} />}
    />
  );
}
