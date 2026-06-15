import { AlertTriangle, CalendarClock, ClipboardList, Plane } from "lucide-react";

import FlightTable from "../components/FlightTable.jsx";
import StatCard from "../components/StatCard.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { getStats, getUpcomingFlights, markBoardingSent } from "../services/api.js";

export default function Dashboard() {
  const stats = useAsync(getStats, []);
  const upcoming = useAsync(getUpcomingFlights, []);

  async function handleMarkSent(bookingId) {
    await markBoardingSent(bookingId);
    await Promise.all([stats.reload(), upcoming.reload()]);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Dashboard</h1>
          <p className="text-sm text-slate-500">Live view from Google Sheets with scheduled 48-hour alerts.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Bookings" value={stats.data?.total_bookings} Icon={ClipboardList} />
        <StatCard title="Flights in Next 48 Hours" value={stats.data?.upcoming_flights} Icon={Plane} tone="success" />
        <StatCard title="Boarding Pass Pending" value={stats.data?.boarding_pending} Icon={CalendarClock} tone="warning" />
        <StatCard title="Missed Flights" value={stats.data?.missed_flights} Icon={AlertTriangle} tone="danger" />
      </div>

      <FlightTable
        title="Upcoming Flights"
        rows={upcoming.data || []}
        loading={upcoming.loading}
        error={upcoming.error}
        onMarkSent={handleMarkSent}
      />
    </div>
  );
}
