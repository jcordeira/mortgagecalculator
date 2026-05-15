import type { ClientRecord, PublicScenario, ScenarioRecord } from "@/lib/types";

type ScenarioRow = {
  id: string;
  client_id: string | null;
  client_name: string | null;
  client_email: string | null;
  property_address: string | null;
  notes: string | null;
  purchase_price: number | string;
  down_payment_amount: number | string;
  loan_amount: number | string;
  interest_rate: number | string;
  loan_term_years: number;
  property_taxes_annual: number | string;
  homeowners_insurance_annual: number | string;
  hoa_monthly: number | string;
  mortgage_insurance_monthly: number | string;
  other_monthly_costs: number | string;
  lender_credit: number | string;
  points_costs: number | string;
  share_slug: string;
  prepared_by_name: string | null;
  prepared_by_company: string | null;
  prepared_by_email: string | null;
  prepared_by_phone: string | null;
  created_at: string;
  updated_at?: string;
};

type ClientRow = {
  id: string;
  name: string;
  email: string | null;
  created_at: string;
};

function toNumber(value: number | string | null | undefined) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function rowToScenario(row: ScenarioRow): ScenarioRecord {
  return {
    id: row.id,
    clientId: row.client_id,
    clientName: row.client_name ?? "",
    clientEmail: row.client_email ?? "",
    propertyAddress: row.property_address ?? "",
    notes: row.notes ?? "",
    purchasePrice: toNumber(row.purchase_price),
    downPaymentAmount: toNumber(row.down_payment_amount),
    loanAmount: toNumber(row.loan_amount),
    interestRate: toNumber(row.interest_rate),
    loanTermYears: row.loan_term_years,
    propertyTaxesAnnual: toNumber(row.property_taxes_annual),
    homeownersInsuranceAnnual: toNumber(row.homeowners_insurance_annual),
    hoaMonthly: toNumber(row.hoa_monthly),
    mortgageInsurancePercent: toNumber(row.mortgage_insurance_monthly),
    otherMonthlyCosts: toNumber(row.other_monthly_costs),
    lenderCredit: toNumber(row.lender_credit),
    pointsCosts: toNumber(row.points_costs),
    shareSlug: row.share_slug,
    preparedBy: {
      name: row.prepared_by_name ?? "",
      company: row.prepared_by_company ?? "",
      email: row.prepared_by_email ?? "",
      phone: row.prepared_by_phone ?? ""
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function rowToPublicScenario(row: ScenarioRow): PublicScenario {
  return rowToScenario(row) as PublicScenario;
}

export function rowToClient(row: ClientRow): ClientRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: row.created_at
  };
}

export function scenarioToRow(scenario: ScenarioRecord, userId: string, clientId?: string | null) {
  return {
    id: scenario.id,
    user_id: userId,
    client_id: clientId ?? scenario.clientId ?? null,
    client_name: scenario.clientName,
    client_email: scenario.clientEmail,
    property_address: scenario.propertyAddress,
    notes: scenario.notes,
    purchase_price: scenario.purchasePrice,
    down_payment_amount: scenario.downPaymentAmount,
    loan_amount: scenario.loanAmount,
    interest_rate: scenario.interestRate,
    loan_term_years: scenario.loanTermYears,
    property_taxes_annual: scenario.propertyTaxesAnnual,
    homeowners_insurance_annual: scenario.homeownersInsuranceAnnual,
    hoa_monthly: scenario.hoaMonthly,
    mortgage_insurance_monthly: scenario.mortgageInsurancePercent,
    other_monthly_costs: scenario.otherMonthlyCosts,
    lender_credit: scenario.lenderCredit,
    points_costs: scenario.pointsCosts,
    share_slug: scenario.shareSlug,
    prepared_by_name: scenario.preparedBy.name,
    prepared_by_company: scenario.preparedBy.company,
    prepared_by_email: scenario.preparedBy.email,
    prepared_by_phone: scenario.preparedBy.phone
  };
}
