import { COMPLIANCE_DISCLAIMER } from "@/lib/constants";
import { currency, percent } from "@/lib/format";
import { calculateMortgage } from "@/lib/mortgage";
import type { ScenarioRecord } from "@/lib/types";

export function buildScenarioSummary(scenario: ScenarioRecord) {
  const calculation = calculateMortgage(scenario);

  // One source of truth for clipboard, email-ready text, and PDF output.
  return [
    `Mortgage payment estimate for ${scenario.clientName || "Client"}`,
    scenario.propertyAddress ? `Property: ${scenario.propertyAddress}` : "",
    `Purchase price: ${currency(scenario.purchasePrice)}`,
    `Down payment: ${currency(scenario.downPaymentAmount)} (${percent(calculation.downPaymentPercent)})`,
    `Loan amount: ${currency(scenario.loanAmount)}`,
    `Rate and term: ${scenario.interestRate.toFixed(3)}% for ${scenario.loanTermYears} years`,
    "",
    "Estimated monthly payment",
    `Principal and interest: ${currency(calculation.principalAndInterest)}`,
    `Taxes: ${currency(calculation.monthlyTaxes)}`,
    `Insurance: ${currency(calculation.monthlyInsurance)}`,
    `Mortgage insurance: ${currency(calculation.monthlyMortgageInsurance)}`,
    `HOA: ${currency(calculation.monthlyHoa)}`,
    `Other monthly costs: ${currency(calculation.monthlyOther)}`,
    `Total estimated payment: ${currency(calculation.totalMonthlyPayment)}`,
    "",
    `Down payment: ${currency(scenario.downPaymentAmount)} (${percent(calculation.downPaymentPercent)})`,
    `Loan-to-value: ${percent(calculation.loanToValue)}`,
    `Total payment: ${currency(calculation.totalMonthlyPayment)} / month`,
    "",
    `Prepared by: ${scenario.preparedBy.name}, ${scenario.preparedBy.company}`,
    `${scenario.preparedBy.email} ${scenario.preparedBy.phone}`,
    "",
    COMPLIANCE_DISCLAIMER
  ]
    .filter(Boolean)
    .join("\n");
}

export function getSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }

  if (typeof window !== "undefined") {
    return window.location.origin;
  }

  return "http://localhost:3000";
}
