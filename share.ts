"use client";

import { Calculator, Contact, DollarSign, Home, Percent, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { Field, SelectInput, TextArea, TextInput } from "@/components/Field";
import { LOAN_TERMS } from "@/lib/constants";
import { calculateMortgage, cleanNumber } from "@/lib/mortgage";
import type { ScenarioRecord } from "@/lib/types";

type ScenarioFormProps = {
  scenario: ScenarioRecord;
  onChange: (scenario: ScenarioRecord) => void;
};

type NumberKey =
  | "purchasePrice"
  | "downPaymentAmount"
  | "loanAmount"
  | "interestRate"
  | "loanTermYears"
  | "propertyTaxesAnnual"
  | "homeownersInsuranceAnnual"
  | "hoaMonthly"
  | "mortgageInsurancePercent"
  | "otherMonthlyCosts"
  | "lenderCredit"
  | "pointsCosts";

export function ScenarioForm({ scenario, onChange }: ScenarioFormProps) {
  const calculation = calculateMortgage(scenario);

  function updateText<K extends keyof ScenarioRecord>(key: K, value: ScenarioRecord[K]) {
    onChange({ ...scenario, [key]: value });
  }

  function updatePreparedBy<K extends keyof ScenarioRecord["preparedBy"]>(
    key: K,
    value: ScenarioRecord["preparedBy"][K]
  ) {
    onChange({
      ...scenario,
      preparedBy: {
        ...scenario.preparedBy,
        [key]: value
      }
    });
  }

  function updateNumber(key: NumberKey, rawValue: string) {
    const value = cleanNumber(rawValue);
    const next = { ...scenario, [key]: value };

    if (key === "purchasePrice") {
      const currentDownPercent =
        scenario.purchasePrice > 0 ? scenario.downPaymentAmount / scenario.purchasePrice : 0.1;
      next.downPaymentAmount = Math.round(value * currentDownPercent * 100) / 100;
      next.loanAmount = Math.max(0, value - next.downPaymentAmount);
    }

    if (key === "downPaymentAmount") {
      next.downPaymentAmount = Math.min(value, next.purchasePrice);
      next.loanAmount = Math.max(0, next.purchasePrice - next.downPaymentAmount);
    }

    if (key === "loanAmount") {
      next.loanAmount = Math.min(value, next.purchasePrice);
      next.downPaymentAmount = Math.max(0, next.purchasePrice - next.loanAmount);
    }

    onChange(next);
  }

  function updateDownPaymentPercent(rawValue: string) {
    const downPaymentPercent = cleanNumber(rawValue);
    const downPaymentAmount = Math.round(scenario.purchasePrice * (downPaymentPercent / 100) * 100) / 100;

    onChange({
      ...scenario,
      downPaymentAmount,
      loanAmount: Math.max(0, scenario.purchasePrice - downPaymentAmount)
    });
  }

  return (
    <div className="grid gap-5">
      <FormSection icon={<UserRound size={18} />} title="Client and Property">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Client name">
            <TextInput
              value={scenario.clientName}
              onChange={(event) => updateText("clientName", event.target.value)}
              placeholder="Jane Client"
            />
          </Field>
          <Field label="Client email">
            <TextInput
              type="email"
              value={scenario.clientEmail}
              onChange={(event) => updateText("clientEmail", event.target.value)}
              placeholder="jane@example.com"
            />
          </Field>
        </div>
        <Field label="Property address">
          <TextInput
            value={scenario.propertyAddress}
            onChange={(event) => updateText("propertyAddress", event.target.value)}
            placeholder="123 Main Street, City, ST"
          />
        </Field>
        <Field label="Notes">
          <TextArea
            value={scenario.notes}
            onChange={(event) => updateText("notes", event.target.value)}
            placeholder="Client goals, assumptions, follow-up items"
          />
        </Field>
      </FormSection>

      <FormSection icon={<Home size={18} />} title="Loan Scenario">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <MoneyField
            label="Purchase Price"
            value={scenario.purchasePrice}
            onChange={(value) => updateNumber("purchasePrice", value)}
          />
          <MoneyField
            label="Down Payment"
            value={scenario.downPaymentAmount}
            onChange={(value) => updateNumber("downPaymentAmount", value)}
          />
          <Field label="Down Payment %" hint="Synced">
            <div className="relative">
              <TextInput
                type="number"
                step="0.01"
                value={Number.isFinite(calculation.downPaymentPercent) ? calculation.downPaymentPercent.toFixed(2) : "0"}
                onChange={(event) => updateDownPaymentPercent(event.target.value)}
                className="pr-9"
              />
              <Percent className="pointer-events-none absolute right-3 top-3 text-slate-400" size={16} />
            </div>
          </Field>
          <MoneyField
            label="Loan Amount"
            value={scenario.loanAmount}
            onChange={(value) => updateNumber("loanAmount", value)}
          />
          <Field label="Interest Rate">
            <div className="relative">
              <TextInput
                type="number"
                step="0.001"
                value={scenario.interestRate}
                onChange={(event) => updateNumber("interestRate", event.target.value)}
                className="pr-9"
              />
              <Percent className="pointer-events-none absolute right-3 top-3 text-slate-400" size={16} />
            </div>
          </Field>
          <Field label="Loan Term">
            <SelectInput
              value={scenario.loanTermYears}
              onChange={(event) => updateNumber("loanTermYears", event.target.value)}
            >
              {LOAN_TERMS.map((term) => (
                <option key={term} value={term}>
                  {term} years
                </option>
              ))}
            </SelectInput>
          </Field>
        </div>
      </FormSection>

      <FormSection icon={<Calculator size={18} />} title="Monthly Costs and Credits">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <MoneyField
            label="Property Taxes Annual"
            value={scenario.propertyTaxesAnnual}
            onChange={(value) => updateNumber("propertyTaxesAnnual", value)}
          />
          <MoneyField
            label="Homeowners Insurance Annual"
            value={scenario.homeownersInsuranceAnnual}
            onChange={(value) => updateNumber("homeownersInsuranceAnnual", value)}
          />
          <MoneyField
            label="HOA Monthly"
            value={scenario.hoaMonthly}
            onChange={(value) => updateNumber("hoaMonthly", value)}
          />
          <Field label="Mortgage Insurance %" hint="Annual">
            <div className="relative">
              <TextInput
                type="number"
                step="0.01"
                min="0"
                value={scenario.mortgageInsurancePercent}
                onChange={(event) => updateNumber("mortgageInsurancePercent", event.target.value)}
                className="pr-9"
              />
              <Percent className="pointer-events-none absolute right-3 top-3 text-slate-400" size={16} />
            </div>
          </Field>
          <MoneyField
            label="Other Monthly Costs"
            value={scenario.otherMonthlyCosts}
            onChange={(value) => updateNumber("otherMonthlyCosts", value)}
          />
          <MoneyField
            label="Lender Credit"
            value={scenario.lenderCredit}
            onChange={(value) => updateNumber("lenderCredit", value)}
          />
          <MoneyField
            label="Points / Costs"
            value={scenario.pointsCosts}
            onChange={(value) => updateNumber("pointsCosts", value)}
          />
        </div>
      </FormSection>

      <FormSection icon={<Contact size={18} />} title="Prepared By">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name">
            <TextInput
              value={scenario.preparedBy.name}
              onChange={(event) => updatePreparedBy("name", event.target.value)}
            />
          </Field>
          <Field label="Company">
            <TextInput
              value={scenario.preparedBy.company}
              onChange={(event) => updatePreparedBy("company", event.target.value)}
            />
          </Field>
          <Field label="Email">
            <TextInput
              type="email"
              value={scenario.preparedBy.email}
              onChange={(event) => updatePreparedBy("email", event.target.value)}
            />
          </Field>
          <Field label="Phone">
            <TextInput
              value={scenario.preparedBy.phone}
              onChange={(event) => updatePreparedBy("phone", event.target.value)}
            />
          </Field>
        </div>
      </FormSection>
    </div>
  );
}

function FormSection({
  icon,
  title,
  children
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-slateLine bg-white p-5 shadow-soft">
      <div className="mb-4 flex items-center gap-2 text-ink">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-ocean/10 text-ocean">
          {icon}
        </span>
        <h2 className="text-base font-semibold">{title}</h2>
      </div>
      <div className="grid gap-4">{children}</div>
    </section>
  );
}

function MoneyField({
  label,
  value,
  onChange
}: {
  label: string;
  value: number;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <div className="relative">
        <TextInput
          type="number"
          step="0.01"
          min="0"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="pl-9"
        />
        <DollarSign className="pointer-events-none absolute left-3 top-3 text-slate-400" size={16} />
      </div>
    </Field>
  );
}
