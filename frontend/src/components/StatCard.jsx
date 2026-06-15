export default function StatCard({ title, value, Icon, tone = "brand" }) {
  const toneClass = {
    brand: "bg-blue-50 text-brand",
    success: "bg-emerald-50 text-success",
    warning: "bg-amber-50 text-warning",
    danger: "bg-red-50 text-danger",
  }[tone];

  return (
    <article className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-semibold tracking-normal text-ink">{value ?? 0}</p>
        </div>
        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg ${toneClass}`}>
          <Icon size={24} aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}
