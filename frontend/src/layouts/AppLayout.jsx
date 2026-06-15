import { Bell, CalendarClock, CheckCircle2, Gauge, Menu, Search, Settings, UserRound, XCircle } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { searchBookings } from "../services/api.js";

const navItems = [
  { label: "Dashboard", to: "/", Icon: Gauge },
  { label: "Upcoming Flights", to: "/upcoming", Icon: CalendarClock },
  { label: "Boarding Pending", to: "/pending", Icon: CheckCircle2 },
  { label: "Missed Flights", to: "/missed", Icon: XCircle },
  { label: "Settings", to: "/settings", Icon: Settings },
];

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const navigate = useNavigate();

  async function handleSearch(event) {
    const value = event.target.value;
    setQuery(value);
    if (value.trim().length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    const matches = await searchBookings(value).catch(() => []);
    setResults(matches.slice(0, 6));
    setSearching(false);
  }

  return (
    <div className="min-h-screen bg-mist">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-line bg-white transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center border-b border-line px-5">
          <button
            className="focus-ring mr-3 inline-grid h-9 w-9 place-items-center rounded-md lg:hidden"
            onClick={() => setSidebarOpen(false)}
            type="button"
            title="Close menu"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <div>
            <p className="text-lg font-bold text-ink">BoardingAlert</p>
            <p className="text-xs font-medium uppercase tracking-normal text-slate-500">Travel operations</p>
          </div>
        </div>
        <nav className="space-y-1 p-4">
          {navItems.map(({ label, to, Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex h-11 items-center gap-3 rounded-md px-3 text-sm font-semibold ${
                  isActive ? "bg-blue-50 text-brand" : "text-slate-600 hover:bg-slate-50 hover:text-ink"
                }`
              }
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white px-4 lg:px-6">
          <button
            className="focus-ring inline-grid h-10 w-10 place-items-center rounded-md border border-line lg:hidden"
            onClick={() => setSidebarOpen(true)}
            type="button"
            title="Open menu"
          >
            <Menu size={20} aria-hidden="true" />
          </button>

          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              className="focus-ring h-10 w-full max-w-2xl rounded-md border border-line bg-white pl-10 pr-3 text-sm"
              placeholder="Search passenger, mobile, email, PNR, airline"
              value={query}
              onChange={handleSearch}
            />
            {query.trim().length >= 2 ? (
              <div className="absolute left-0 right-0 top-12 z-40 max-w-2xl rounded-lg border border-line bg-white shadow-panel">
                {searching ? (
                  <p className="p-4 text-sm text-slate-500">Searching...</p>
                ) : results.length ? (
                  <div className="max-h-80 overflow-auto py-2">
                    {results.map((item) => (
                      <button
                        key={item.Booking_ID || item.booking_id}
                        className="block w-full px-4 py-3 text-left text-sm hover:bg-slate-50"
                        onClick={() => {
                          setQuery("");
                          setResults([]);
                          navigate("/upcoming");
                        }}
                        type="button"
                      >
                        <span className="block font-semibold text-ink">{item.Passenger_Name || item.passenger_name}</span>
                        <span className="text-slate-500">
                          {item.Airline || item.airline} - {item.PNR || item.pnr}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="p-4 text-sm text-slate-500">No matching bookings</p>
                )}
              </div>
            ) : null}
          </div>

          <button className="focus-ring inline-grid h-10 w-10 place-items-center rounded-md border border-line" type="button" title="Notifications">
            <Bell size={19} aria-hidden="true" />
          </button>
          <div className="hidden h-10 items-center gap-2 rounded-md border border-line px-3 sm:flex">
            <UserRound size={18} aria-hidden="true" />
            <span className="text-sm font-semibold text-ink">Admin</span>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 lg:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
