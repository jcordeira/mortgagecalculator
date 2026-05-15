import { DEFAULT_PREPARED_BY } from "@/lib/constants";
import type { ScenarioRecord } from "@/lib/types";

export function createShareSlug() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function defaultScenario(): ScenarioRecord {
  const purchasePrice = 500000;
  const downPaymentAmount = 50000;

  return {
    clientName: "",
    clientEmail: "",
    propertyAddress: "",
    notes: "",
    purchasePrice,
    downPaymentAmount,
    loanAmount: purchasePrice - downPaymentAmount,
    interestRate: 6.75,
    loanTermYears: 30,
    propertyTaxesAnnual: 6500,
    homeownersInsuranceAnnual: 1800,
    hoaMonthly: 0,
    mortgageInsurancePercent: 0,
    otherMonthlyCosts: 0,
    lenderCredit: 0,
    pointsCosts: 0,
    shareSlug: createShareSlug(),
    preparedBy: DEFAULT_PREPARED_BY
  };
}

export function scenarioTitle(scenario: Pick<ScenarioRecord, "clientName" | "propertyAddress">) {
  if (scenario.clientName && scenario.propertyAddress) {
    return `${scenario.clientName} - ${scenario.propertyAddress}`;
  }

  return scenario.clientName || scenario.propertyAddress || "Untitled scenario";
}

export function cloneScenario(source: ScenarioRecord): ScenarioRecord {
  return {
    ...source,
    id: undefined,
    shareSlug: createShareSlug(),
    notes: source.notes ? `${source.notes}\nDuplicated from prior scenario.` : "Duplicated scenario."
  };
}
