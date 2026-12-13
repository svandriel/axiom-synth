const FRACTION_PERCENT_SCALE = 100;

export function fractionPercentDisplay(value: number): string {
  return `${Math.round(value * FRACTION_PERCENT_SCALE)}%`;
}
