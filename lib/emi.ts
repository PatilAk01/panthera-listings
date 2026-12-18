// EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
// P = loan amount, r = monthly interest rate, n = number of monthly payments
export function calculateEmi(principal: number, annualRatePercent: number, years: number): number {
  const n = years * 12;
  if (principal <= 0 || n <= 0) return 0;
  const r = annualRatePercent / 12 / 100;
  if (r === 0) return principal / n; // interest-free edge case
  const growth = Math.pow(1 + r, n);
  return (principal * r * growth) / (growth - 1);
}
