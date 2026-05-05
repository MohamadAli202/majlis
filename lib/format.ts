export function formatKwd(amount: number): string {
  return `${amount.toFixed(3)} KWD`;
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-GB").format(n);
}
