import { ArrowDownUp, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";

export default function DataTable({
  title,
  rows = [],
  columns,
  loading,
  error,
  onRowAction,
  emptyText = "No records found.",
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState({ key: columns[0]?.key, direction: "asc" });

  const filteredRows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = !needle
      ? rows
      : rows.filter((row) =>
          columns.some((column) => String(column.getValue?.(row) ?? "").toLowerCase().includes(needle)),
        );

    return [...filtered].sort((a, b) => {
      const column = columns.find((item) => item.key === sort.key);
      const left = String(column?.getValue?.(a) ?? "").toLowerCase();
      const right = String(column?.getValue?.(b) ?? "").toLowerCase();
      if (left === right) return 0;
      const result = left > right ? 1 : -1;
      return sort.direction === "asc" ? result : -result;
    });
  }, [rows, query, columns, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  const visibleRows = filteredRows.slice(start, start + pageSize);

  function toggleSort(key) {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  }

  return (
    <section className="rounded-lg border border-line bg-white shadow-panel">
      <div className="flex flex-col gap-4 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          <p className="text-sm text-slate-500">{filteredRows.length} records</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              className="focus-ring h-10 w-full rounded-md border border-line bg-white pl-10 pr-3 text-sm sm:w-72"
              placeholder="Filter table"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </label>
          <select
            className="focus-ring h-10 rounded-md border border-line bg-white px-3 text-sm"
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value));
              setPage(1);
            }}
          >
            {[10, 25, 50].map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <div className="p-6 text-sm text-danger">Unable to load records. Check backend and credentials.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                {columns.map((column) => (
                  <th key={column.key} className="whitespace-nowrap border-b border-line px-4 py-3 font-semibold">
                    <button
                      className="focus-ring inline-flex h-8 items-center gap-2 rounded-md px-1 text-left"
                      onClick={() => toggleSort(column.key)}
                      type="button"
                    >
                      {column.header}
                      <ArrowDownUp size={14} aria-hidden="true" />
                    </button>
                  </th>
                ))}
                {onRowAction ? <th className="border-b border-line px-4 py-3">Action</th> : null}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-8 text-center text-slate-500" colSpan={columns.length + (onRowAction ? 1 : 0)}>
                    Loading records...
                  </td>
                </tr>
              ) : visibleRows.length ? (
                visibleRows.map((row, index) => (
                  <tr key={row.Booking_ID || row.booking_id || index} className="hover:bg-slate-50">
                    {columns.map((column) => (
                      <td key={column.key} className="max-w-72 border-b border-line px-4 py-3 align-middle text-slate-700">
                        {column.render ? column.render(row) : column.getValue?.(row)}
                      </td>
                    ))}
                    {onRowAction ? (
                      <td className="border-b border-line px-4 py-3 align-middle">{onRowAction(row)}</td>
                    ) : null}
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="px-4 py-8 text-center text-slate-500" colSpan={columns.length + (onRowAction ? 1 : 0)}>
                    {emptyText}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Page {currentPage} of {pageCount}
        </p>
        <div className="flex items-center gap-2">
          <button
            className="focus-ring inline-grid h-9 w-9 place-items-center rounded-md border border-line bg-white text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            disabled={currentPage === 1}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            type="button"
            title="Previous page"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            className="focus-ring inline-grid h-9 w-9 place-items-center rounded-md border border-line bg-white text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            disabled={currentPage === pageCount}
            onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
            type="button"
            title="Next page"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
