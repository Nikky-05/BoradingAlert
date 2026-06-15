import { Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./layouts/AppLayout.jsx";
import BoardingPending from "./pages/BoardingPending.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import MissedFlights from "./pages/MissedFlights.jsx";
import Settings from "./pages/Settings.jsx";
import UpcomingFlights from "./pages/UpcomingFlights.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="/upcoming" element={<UpcomingFlights />} />
        <Route path="/pending" element={<BoardingPending />} />
        <Route path="/missed" element={<MissedFlights />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
