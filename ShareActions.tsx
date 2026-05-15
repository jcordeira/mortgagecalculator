import { notFound } from "next/navigation";
import { PaymentBreakdown } from "@/components/PaymentBreakdown";
import { PreparedBy } from "@/components/PreparedBy";
import { ShareActions } from "@/components/ShareActions";
import { currency, percent } from "@/lib/format";
import { calculateMortgage } from "@/lib/mortgage";
import { rowToPublicScenario } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

type SharePageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function SharePage({ params }: SharePageProps) {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <main className="grid min-h-screen place-items-center bg-paper p-4 text-ink">
        <section className="max-w-xl rounded-lg border border-slateLine bg-white p-6 shadow-soft">
          <p className="text-sm font-semibold uppercase tracking-wide text-ocean">Setup required</p>
          <h1 className="mt-2 text-2xl font-semibold">Public links need Supabase</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Add your Supabase environment variables and run the included database schema to enable shared
            client pages.
          </p>
        </section>
      </main>
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_scenario", { p_share_slug: slug }).single();

  if (error || !data) {
    notFound();
  }

  const scenario = rowToPublicScenario(data as never);
  const calculation = calculateMortgage(scenario);

  return (
    <main className="min-h-screen bg-paper text-ink">
      <section className="border-b border-slateLine bg-white">
        <div className="mx-auto grid max-w-5xl gap-4 px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-ocean">Mortgage payment estimate</p>
          <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <h1 className="text-3xl font-semibold text-ink">{scenario.clientName || "Client estimate"}</h1>
              <p className="mt-2 text-base text-slate-600">{scenario.propertyAddress || "Property address not provided"}</p>
            </div>
            <div className="rounded-lg bg-paper p-4 text-left md:text-right">
              <p className="text-sm text-slate-500">Estimated monthly payment</p>
              <p className="mt-1 text-3xl font-semibold text-ocean">{currency(calculation.totalMonthlyPayment)}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <PublicMetric label="Purchase price" value={currency(scenario.purchasePrice)} />
          <PublicMetric
            label="Down payment"
            value={`${currency(scenario.downPaymentAmount)} (${percent(calculation.downPaymentPercent)})`}
          />
          <PublicMetric label="Loan amount" value={currency(scenario.loanAmount)} />
          <PublicMetric label="Rate and term" value={`${scenario.interestRate.toFixed(3)}% / ${scenario.loanTermYears} years`} />
        </section>

        <PaymentBreakdown scenario={scenario} showDisclaimer />
        <ShareActions scenario={scenario} />
        <PreparedBy preparedBy={scenario.preparedBy} />
      </div>
    </main>
  );
}

function PublicMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slateLine bg-white p-4 shadow-soft">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-semibold text-ink">{value}</p>
    </div>
  );
}
