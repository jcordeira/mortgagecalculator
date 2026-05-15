import type { PreparedBy as PreparedByType } from "@/lib/types";

export function PreparedBy({ preparedBy }: { preparedBy: PreparedByType }) {
  return (
    <section className="rounded-lg border border-slateLine bg-white p-5 shadow-soft">
      <p className="text-sm font-semibold uppercase tracking-wide text-ocean">Prepared by</p>
      <div className="mt-3 grid gap-1 text-sm text-slate-600">
        <p className="text-base font-semibold text-ink">{preparedBy.name}</p>
        <p>{preparedBy.company}</p>
        <p>{preparedBy.email}</p>
        <p>{preparedBy.phone}</p>
      </div>
    </section>
  );
}
