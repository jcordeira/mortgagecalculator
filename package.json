import type { MortgageInputs } from "@/lib/mortgage";

export type PreparedBy = {
  name: string;
  company: string;
  email: string;
  phone: string;
};

export type ScenarioRecord = MortgageInputs & {
  id?: string;
  clientId?: string | null;
  clientName: string;
  clientEmail: string;
  propertyAddress: string;
  notes: string;
  shareSlug: string;
  preparedBy: PreparedBy;
  createdAt?: string;
  updatedAt?: string;
};

export type ClientRecord = {
  id: string;
  name: string;
  email: string | null;
  createdAt: string;
};

export type PublicScenario = ScenarioRecord & {
  createdAt: string;
};
