import { RefreshCcw } from "lucide-react";
import { useState } from "react";

import { refreshCache } from "../services/api.js";

export default function Settings() {
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRefresh() {
    setLoading(true);
    setStatus("");
    try {
      const rows = await refreshCache();
      setStatus(`Google Sheet cache refreshed with ${rows.length} bookings.`);
    } catch {
      setStatus("Unable to refresh cache. Check backend logs and Google credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Settings</h1>
        <p className="text-sm text-slate-500">Operational controls for Google Sheets refresh and integrations.</p>
      </div>

      <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-ink">Google Sheets Cache</h2>
            <p className="mt-1 text-sm text-slate-500">The backend refreshes automatically every 5 minutes.</p>
          </div>
          <button
            className="focus-ring inline-flex h-10 items-center justify-center gap-2 rounded-md bg-brand px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
            disabled={loading}
            onClick={handleRefresh}
            type="button"
          >
            <RefreshCcw size={17} aria-hidden="true" />
            Refresh now
          </button>
        </div>
        {status ? <p className="mt-4 rounded-md bg-slate-50 p-3 text-sm text-slate-700">{status}</p> : null}
      </section>

      <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
        <h2 className="text-lg font-semibold text-ink">Notification Providers</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-md border border-line p-4">
            <p className="font-semibold text-ink">Email SMTP</p>
            <p className="mt-1 text-sm text-slate-500">Configured through backend environment variables.</p>
          </div>
          <div className="rounded-md border border-line p-4">
            <p className="font-semibold text-ink">WhatsApp Business API</p>
            <p className="mt-1 text-sm text-slate-500">Provider abstraction is ready for API credentials and templates.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
