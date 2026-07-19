import { useState } from "react";
import CrudManager from "../../components/admin/CrudManager";
import { bookingsApi } from "../../api/services";
import { useToast } from "../../context/ToastContext";

const columns = [
  { key: "bookingId", label: "ID" },
  { key: "userName", label: "Passenger/User" },
  { key: "flightNumber", label: "Flight" },
  { key: "travelDate", label: "Travel Date" },
  { key: "totalAmount", label: "Amount", render: (r) => `₹${Number(r.totalAmount).toLocaleString()}` },
  {
    key: "bookingStatus", label: "Status",
    render: (r) => (
      <span className={`badge badge-${r.bookingStatus === "Confirmed" ? "success" : r.bookingStatus === "Cancelled" ? "danger" : "neutral"}`}>
        {r.bookingStatus}
      </span>
    ),
  },
];

const fields = [
  { name: "travelDate", label: "Travel Date", type: "date", required: true },
  { name: "totalAmount", label: "Total Amount", type: "number", required: true },
  {
    name: "bookingStatus", label: "Status", type: "select", required: true,
    options: [
      { value: "Confirmed", label: "Confirmed" },
      { value: "Cancelled", label: "Cancelled" },
      { value: "Pending", label: "Pending" },
    ],
  },
];

function CancelButton({ row, reload }) {
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);

  if (row.bookingStatus === "Cancelled") return null;

  const handleCancel = async () => {
    setBusy(true);
    try {
      await bookingsApi.cancel(row.bookingId);
      showToast("Booking cancelled.");
      reload();
    } catch {
      showToast("Failed to cancel booking.", "error");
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

export default function ManageBookings() {
  const api = { getAll: bookingsApi.getAll, update: bookingsApi.update, delete: bookingsApi.delete };
  const transformOut = (form) => ({ ...form, totalAmount: Number(form.totalAmount) });

  return (
    <CrudManager
      title="Bookings"
      api={api}
      columns={columns}
      fields={fields}
      idField="bookingId"
      transformOut={transformOut}
      extraActions={(row, reload) => <CancelButton row={row} reload={reload} />}
    />
  );
}
