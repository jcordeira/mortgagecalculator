export type MortgageInputs = {
  purchasePrice: number;
  downPaymentAmount: number;
  loanAmount: number;
  interestRate: number;
  loanTermYears: number;
  propertyTaxesAnnual: number;
  homeownersInsuranceAnnual: number;
  hoaMonthly: number;
  mortgageInsurancePercent: number;
  otherMonthlyCosts: number;
  lenderCredit: number;
  pointsCosts: number;
};

export type MortgageCalculation = {
  principalAndInterest: number;
  monthlyTaxes: number;
  monthlyInsurance: number;
  monthlyMortgageInsurance: number;
  monthlyHoa: number;
  monthlyOther: number;
  totalMonthlyPayment: number;
  estimatedCashToClose: number;
  loanToValue: number;
  downPaymentPercent: number;
};

export function cleanNumber(value: unknown) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? Math.max(0, numberValue) : 0;
}

export function calculateMortgage(inputs: MortgageInputs): MortgageCalculation {
  const purchasePrice = cleanNumber(inputs.purchasePrice);
  const downPaymentAmount = cleanNumber(inputs.downPaymentAmount);
  const loanAmount = cleanNumber(inputs.loanAmount);
  const annualRate = cleanNumber(inputs.interestRate) / 100;
  const termMonths = Math.max(1, Math.round(cleanNumber(inputs.loanTermYears) * 12));
  const monthlyRate = annualRate / 12;

  // Standard fixed-rate mortgage principal and interest formula.
  const principalAndInterest =
    monthlyRate === 0
      ? loanAmount / termMonths
      : (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
        (Math.pow(1 + monthlyRate, termMonths) - 1);

  const monthlyTaxes = cleanNumber(inputs.propertyTaxesAnnual) / 12;
  const monthlyInsurance = cleanNumber(inputs.homeownersInsuranceAnnual) / 12;
  const monthlyMortgageInsurance = (loanAmount * (cleanNumber(inputs.mortgageInsurancePercent) / 100)) / 12;
  const monthlyHoa = cleanNumber(inputs.hoaMonthly);
  const monthlyOther = cleanNumber(inputs.otherMonthlyCosts);
  const totalMonthlyPayment =
    principalAndInterest +
    monthlyTaxes +
    monthlyInsurance +
    monthlyMortgageInsurance +
    monthlyHoa +
    monthlyOther;

  return {
    principalAndInterest,
    monthlyTaxes,
    monthlyInsurance,
    monthlyMortgageInsurance,
    monthlyHoa,
    monthlyOther,
    totalMonthlyPayment,
    estimatedCashToClose: Math.max(
      0,
      downPaymentAmount + cleanNumber(inputs.pointsCosts) - cleanNumber(inputs.lenderCredit)
    ),
    loanToValue: purchasePrice > 0 ? (loanAmount / purchasePrice) * 100 : 0,
    downPaymentPercent: purchasePrice > 0 ? (downPaymentAmount / purchasePrice) * 100 : 0
  };
}
