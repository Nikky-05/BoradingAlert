import FlightTable from "../components/FlightTable.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { getUpcomingFlights, markBoardingSent } from "../services/api.js";

export default function UpcomingFlights() {
  const flights = useAsync(getUpcomingFlights, []);

  async function handleMarkSent(bookingId) {
    await markBoardingSent(bookingId);
    await flights.reload();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Upcoming Flights</h1>
        <p className="text-sm text-slate-500">Passengers flying within the next 48 hours.</p>
      </div>
      <FlightTable
        title="Flights in Next 48 Hours"
        rows={flights.data || []}
        loading={flights.loading}
        error={flights.error}
        onMarkSent={handleMarkSent}
      />
    </div>
  );
}
