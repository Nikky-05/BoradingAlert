import FlightTable from "../components/FlightTable.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { getMissedFlights, markBoardingSent } from "../services/api.js";

export default function MissedFlights() {
  const flights = useAsync(getMissedFlights, []);

  async function handleMarkSent(bookingId) {
    await markBoardingSent(bookingId);
    await flights.reload();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Missed Flights</h1>
        <p className="text-sm text-slate-500">Past flights where boarding pass delivery is still pending.</p>
      </div>
      <FlightTable
        title="Missed Flights"
        rows={flights.data || []}
        loading={flights.loading}
        error={flights.error}
        onMarkSent={handleMarkSent}
        missed
      />
    </div>
  );
}
