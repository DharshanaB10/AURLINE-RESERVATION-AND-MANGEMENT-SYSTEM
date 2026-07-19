import { useState } from "react";
import CrudManager from "../../components/admin/CrudManager";
import { ticketsApi } from "../../api/services";
import { useToast } from "../../context/ToastContext";

const columns = [
  { key: "ticketId", label: "ID" },
  { key: "bookingId", label: "Booking" },
  { key: "ticketNumber", label: "Ticket No." },
  { key: "passengerName", label: "Passenger" },
  { key: "flightNumber", label: "Flight" },
  { key: "issueDate", label: "Issued", render: (r) => new Date(r.issueDate).toLocaleString() },
  {
    key: "ticketStatus", label: "Status",
    render: (r) => (
      <span className={`badge badge-${r.ticketStatus === "Confirmed" ? "success" : r.ticketStatus === "Cancelled" ? "danger" : "neutral"}`}>
        {r.ticketStatus}
      </span>
    ),
  },
];

const fields = [
  {
    name: "ticketStatus", label: "Status", type: "select", required: true,
    options: [
      { value: "Confirmed", label: "Confirmed" },
      { value: "Cancelled", label: "Cancelled" },
      { value: "Used", label: "Used" },
    ],
  },
];

function CancelButton({ row, reload }) {
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  if (row.ticketStatus === "Cancelled") return null;

  const handleCancel = async () => {
    setBusy(true);
    try {
      await ticketsApi.cancel(row.ticketId);
      showToast("Ticket cancelled.");
      reload();
    } catch {
      showToast("Failed to cancel ticket.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button className="btn-outline btn-sm" disabled={busy} onClick={handleCancel}>
      Cancel
    </button>
  );
}

export default function ManageTickets() {
  const api = { getAll: ticketsApi.getAll, update: ticketsApi.update, delete: ticketsApi.delete };

  return (
    <CrudManager
      title="Tickets"
      api={api}
      columns={columns}
      fields={fields}
      idField="ticketId"
      extraActions={(row, reload) => <CancelButton row={row} reload={reload} />}
    />
  );
}
