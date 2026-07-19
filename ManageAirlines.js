import CrudManager from "../../components/admin/CrudManager";
import AirlineLogo from "../../components/AirlineLogo";
import { airlinesApi } from "../../api/services";

const columns = [
  { key: "airlineId", label: "ID" },
  {
    key: "airlineName", label: "Airline",
    render: (r) => (
      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <AirlineLogo name={r.airlineName} logoUrl={r.logo} size={28} />
        {r.airlineName}
      </span>
    ),
  },
  { key: "airlineCode", label: "Code" },
  { key: "country", label: "Country" },
  { key: "status", label: "Status" },
];

const fields = [
  { name: "airlineName", label: "Airline Name", required: true },
  { name: "airlineCode", label: "Airline Code", required: true },
  { name: "country", label: "Country", required: true },
  { name: "logo", label: "Logo URL" },
  {
    name: "status", label: "Status", type: "select", required: true,
    options: [{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }],
  },
];

export default function ManageAirlines() {
  return (
    <CrudManager
      title="Airlines"
      api={airlinesApi}
      columns={columns}
      fields={fields}
      idField="airlineId"
      emptyForm={{ status: "Active" }}
    />
  );
}
