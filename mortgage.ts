import { COMPLIANCE_DISCLAIMER } from "@/lib/constants";
import { currency, percent } from "@/lib/format";
import { calculateMortgage } from "@/lib/mortgage";
import type { ScenarioRecord } from "@/lib/types";

type PaymentBreakdownProps = {
  scenario: ScenarioRecord;
  compact?: boolean;
  showDisclaimer?: boolean;
};

export function PaymentBreakdown({
  scenario,
  compact = false,
  showDisclaimer = false
}: PaymentBreakdownProps) {
  const calculation = calculateMortgage(scenario);
  const rows = [
    ["Principal & Interest", calculation.principalAndInterest],
    ["Monthly Taxes", calculation.monthlyTaxes],
    ["Monthly Insurance", calculation.monthlyInsurance],
    ["Monthly Mortgage Insurance", calculation.monthlyMortgageInsurance],
    ["Monthly HOA", calculation.monthlyHoa],
    ["Other Monthly Costs", calculation.monthlyOther]
  ] as const;

  return (
    <section className="rounded-lg border border-slateLine bg-white shadow-soft">
      <div className="border-b border-slateLine p-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-ocean">Estimated payment</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-3xl font-semibold text-ink">
            {currency(calculation.totalMonthlyPayment)}
            <span className="ml-1 text-base font-medium text-slate-500">/ month</span>
          </h2>
          <div className="text-right text-sm text-slate-600">
            <div>{currency(scenario.loanAmount)} loan</div>
            <div>{scenario.interestRate.toFixed(3)}% for {scenario.loanTermYears} years</div>
          </div>
        </div>
      </div>

      <div className="grid gap-2 p-5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 text-sm">
            <span className="text-slate-600">{label}</span>
            <span className="font-semibold text-ink">{currency(value)}</span>
          </div>
        ))}
      </div>

      <div className={`grid gap-3 border-t border-slateLine p-5 ${compact ? "" : "sm:grid-cols-3"}`}>
        <Metric
          label="Down Payment"
          value={`${currency(scenario.downPaymentAmount)} (${percent(calculation.downPaymentPercent)})`}
        />
        <Metric label="Loan-to-Value" value={percent(calculation.loanToValue)} />
        <Metric label="Total Payment" value={currency(calculation.totalMonthlyPayment)} />
      </div>

      {showDisclaimer ? (
        <p className="border-t border-slateLine p-5 text-xs leading-5 text-slate-500">
          {COMPLIANCE_DISCLAIMER}
        </p>
      ) : null}
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-paper p-3">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-lg font-semibold text-ink">{value}</div>
    </div>
  );
}
