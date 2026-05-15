export const COMPLIANCE_DISCLAIMER =
  "This payment estimate is for informational purposes only and does not constitute a loan approval, loan commitment, or guarantee of terms. Actual payment, rate, taxes, insurance, closing costs, and loan approval are subject to verification, underwriting, market conditions, and final lender approval.";

export const LOAN_TERMS = [30, 25, 20, 15, 10] as const;

export const DEFAULT_PREPARED_BY = {
  name: process.env.NEXT_PUBLIC_PREPARED_BY_NAME || "Your Name",
  company: process.env.NEXT_PUBLIC_PREPARED_BY_COMPANY || "Your Mortgage Company",
  email: process.env.NEXT_PUBLIC_PREPARED_BY_EMAIL || "you@example.com",
  phone: process.env.NEXT_PUBLIC_PREPARED_BY_PHONE || "(555) 555-5555"
};
