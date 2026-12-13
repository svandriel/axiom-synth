export const PANEL_UNIT_REM = 10;
export const PANEL_GAP_REM = 0.75;

export function isValidHeightUnits(value: unknown): boolean {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

export function panelHeightRem(units: number): number {
  // A panel spanning multiple units covers the gaps between them.
  return units * PANEL_UNIT_REM + (units - 1) * PANEL_GAP_REM;
}
