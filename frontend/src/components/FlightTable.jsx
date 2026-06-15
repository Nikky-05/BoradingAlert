import { Check } from "lucide-react";

import DataTable from "./DataTable.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { formatDateTime, isBoardingSent, readBooking } from "../utils/booking.js";

const columns = [
  {
    key: "name",
    header: "Name",
    getValue: (row) => readBooking(row, "name"),
    render: (row) => <span className="font-medium text-ink">{readBooking(row, "name")}</span>,
  },
  { key: "mobile", header: "Mobile", getValue: (row) => readBooking(row, "mobile") },
  { key: "email", header: "Email", getValue: (row) => readBooking(row, "email") },
  { key: "airline", header: "Airline", getValue: (row) => readBooking(row, "airline") },
  {
    key: "flightDate",
    header: "Flight Date",
    getValue: (row) =>
      formatDateTime(readBooking(row, "flightDatetime"), readBooking(row, "flightDate"), readBooking(row, "flightTime")),
  },
  { key: "pnr", header: "PNR", getValue: (row) => readBooking(row, "pnr") },
  {
    key: "status",
    header: "Boarding Status",
    getValue: (row) => readBooking(row, "boardingPassSent"),
    render: (row) => <StatusBadge value={readBooking(row, "boardingPassSent")} />,
  },
];

export default function FlightTable({ title, rows, loading, error, onMarkSent, missed = false }) {
  return (
    <DataTable
      title={title}
      rows={rows}
      columns={
        missed
          ? columns.map((column) =>
              column.key === "status"
                ? {
                    ...column,
                    render: (row) => <StatusBadge value={readBooking(row, "boardingPassSent")} tone="danger" />,
                  }
                : column,
            )
          : columns
      }
      loading={loading}
      error={error}
      onRowAction={
        onMarkSent
          ? (row) => {
              const bookingId = readBooking(row, "bookingId");
              const sent = isBoardingSent(readBooking(row, "boardingPassSent"));
              return (
                <button
                  className="focus-ring inline-flex h-9 items-center gap-2 rounded-md bg-brand px-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
                  disabled={sent}
                  onClick={() => onMarkSent(bookingId)}
                  type="button"
                >
                  <Check size={16} aria-hidden="true" />
                  Mark sent
                </button>
              );
            }
          : undefined
      }
    />
  );
}
