/**
 * Formats an integer amount in poisha (1 BDT = 100 poisha) into a BDT currency string.
 */
export function formatBDT(amountPoisha: number): string {
  const bdt = amountPoisha / 100;
  const hasFraction = amountPoisha % 100 !== 0;

  return `৳${bdt.toLocaleString("en-BD", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Converts a BDT decimal or integer input to integer poisha safely.
 */
export function bdtToPoisha(bdt: number): number {
  return Math.round(bdt * 100);
}
