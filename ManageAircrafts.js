import { useEffect, useState } from "react";
import CrudManager from "../../components/admin/CrudManager";
import { aircraftsApi, airlinesApi } from "../../api/services";
import Loader from "../../components/Loader";

export default function ManageAircrafts() {
  const [airlineOptions, setAirlineOptions] = useState(null);

  useEffect(() => {
    airlinesApi.getAll().then((res) => {
      setAirlineOptions(
        (res.data || []).map((a) => ({ value: a.airlineId, label: a.airlineName }))
      );
    });
  }, []);

  if (!airlineOptions) return <Loader />;

  const columns = [
    { key: "aircraftId", label: "ID" },
    { key: "aircraftName", label: "Name" },
    { key: "airlineName", label: "Airline" },
    { key: "model", label: "Model" },
    { key: "capacity", label: "Capacity" },
    { key: "manufacturer", label: "Manufacturer" },
  ];

  const fields = [
    { name: "aircraftName", label: "Aircraft Name", required: true },
    { name: "airlineId", label: "Airline", type: "select", required: true, options: airlineOptions },
    { name: "model", label: "Model", required: true },
    { name: "capacity", label: "Capacity", type: "number", required: true },
    { name: "manufacturer", label: "Manufacturer", required: true },
  ];

  const transformOut = (form) => ({ ...form, airlineId: Number(form.airlineId), capacity: Number(form.capacity) });

  return (
    <CrudManager
      title="Aircrafts"
      api={aircraftsApi}
      columns={columns}
      fields={fields}
      idField="aircraftId"
      transformOut={transformOut}
    />
  );
}
