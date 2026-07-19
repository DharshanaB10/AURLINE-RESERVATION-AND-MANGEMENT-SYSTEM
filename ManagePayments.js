import CrudManager from "../../components/admin/CrudManager";
import { paymentsApi } from "../../api/services";

const columns = [
  { key: "paymentId", label: "ID" },
  { key: "bookingId", label: "Booking" },
  { key: "paymentMethod", label: "Method" },
  { key: "amount", label: "Amount", render: (r) => `₹${Number(r.amount).toLocaleString()}` },
  { key: "transactionId", label: "Transaction ID" },
  {
    key: "paymentStatus", label: "Status",
    render: (r) => (
      <span className={`badge badge-${r.paymentStatus === "Completed" ? "success" : r.paymentStatus === "Failed" ? "danger" : "neutral"}`}>
        {r.paymentStatus}
      </span>
    ),
  },
  { key: "paymentDate", label: "Date", render: (r) => new Date(r.paymentDate).toLocaleString() },
];

const fields = [
  { name: "amount", label: "Amount", type: "number", required: true },
  { name: "paymentMethod", label: "Payment Method", required: true },
  {
    name: "paymentStatus", label: "Status", type: "select", required: true,
    options: [
      { value: "Completed", label: "Completed" },
      { value: "Pending", label: "Pending" },
      { value: "Failed", label: "Failed" },
      { value: "Refunded", label: "Refunded" },
    ],
  },
];

export default function ManagePayments() {
  const api = { getAll: paymentsApi.getAll, update: paymentsApi.update, delete: paymentsApi.delete };
  const transformOut = (form) => ({ ...form, amount: Number(form.amount) });

  return (
    <CrudManager
      title="Payments"
      api={api}
      columns={columns}
      fields={fields}
      idField="paymentId"
      transformOut={transformOut}
    />
  );
}
