import { useEffect, useState } from "react";
import CrudManager from "../../components/admin/CrudManager";
import { seatsApi, flightsApi } from "../../api/services";
import Loader from "../../components/Loader";

export default function ManageSeats() {
  const [flightOptions, setFlightOptions] = useState(null);

  useEffect(() => {
    flightsApi.getAll().then((res) => {
      setFlightOptions(
        (res.data || []).map((f) => ({ value: f.flightId, label: `${f.flightNumber} (${f.source} → ${f.destination})` }))
      );
    });
  }, []);

  if (!flightOptions) return <Loader />;

  const columns = [
    { key: "seatId", label: "ID" },
    { key: "flightNumber", label: "Flight" },
    { key: "seatNumber", label: "Seat No." },
    { key: "classType", label: "Class" },
    { key: "seatStatus", label: "Status" },
  ];

  const fields = [
    { name: "flightId", label: "Flight", type: "select", required: true, options: flightOptions },
    { name: "seatNumber", label: "Seat Number (e.g. 12A)", required: true },
    {
      name: "classType", label: "Class Type", type: "select", required: true,
      options: [
        { value: "Economy", label: "Economy" },
        { value: "Premium Economy", label: "Premium Economy" },
        { value: "Business", label: "Business" },
        { value: "First", label: "First" },
      ],
    },
    {
      name: "seatStatus", label: "Status", type: "select", required: true,
      options: [{ value: "Available", label: "Available" }, { value: "Booked", label: "Booked" }, { value: "Blocked", label: "Blocked" }],
    },
  ];

  const transformOut = (form) => ({ ...form, flightId: Number(form.flightId) });

  return (
    <CrudManager
      title="Seats"
      api={seatsApi}
      columns={columns}
      fields={fields}
      idField="seatId"
      transformOut={transformOut}
      emptyForm={{ seatStatus: "Available" }}
    />
  );
}
