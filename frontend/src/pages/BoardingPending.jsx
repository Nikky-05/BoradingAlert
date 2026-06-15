import FlightTable from "../components/FlightTable.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { getPendingFlights, markBoardingSent } from "../services/api.js";

export default function BoardingPending() {
  const flights = useAsync(getPendingFlights, []);

  async function handleMarkSent(bookingId) {
    await markBoardingSent(bookingId);
    await flights.reload();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Boarding Pending</h1>
        <p className="text-sm text-slate-500">Bookings where boarding pass delivery is still marked as No.</p>
      </div>
      <FlightTable
        title="Pending Boarding Passes"
        rows={flights.data || []}
        loading={flights.loading}
        error={flights.error}
        onMarkSent={handleMarkSent}
      />
    </div>
  );
}
