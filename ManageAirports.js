import CrudManager from "../../components/admin/CrudManager";
import { airportsApi } from "../../api/services";

const columns = [
  { key: "airportId", label: "ID" },
  { key: "airportName", label: "Name" },
  { key: "airportCode", label: "Code" },
  { key: "city", label: "City" },
  { key: "country", label: "Country" },
  { key: "terminal", label: "Terminal" },
];

const fields = [
  { name: "airportName", label: "Airport Name", required: true },
  { name: "airportCode", label: "Airport Code", required: true },
  { name: "city", label: "City", required: true },
  { name: "country", label: "Country", required: true },
  { name: "terminal", label: "Terminal" },
];

export default function ManageAirports() {
  return (
    <CrudManager
      title="Airports"
      api={airportsApi}
      columns={columns}
      fields={fields}
      idField="airportId"
    />
  );
}
