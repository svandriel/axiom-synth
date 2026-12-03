import { describe, expect, it } from 'vitest';
import {
  PANEL_GAP_REM,
  PANEL_UNIT_REM,
  isValidHeightUnits,
  panelHeightRem,
} from './panel';

const ONE_UNIT_REM = 10;
const TWO_UNITS_REM = 20.75;
const THREE_UNITS_REM = 31.5;

describe('panel units', () => {
  it('uses a 10rem base unit and a 0.75rem gap', () => {
    expect(PANEL_UNIT_REM).toBe(10);
    expect(PANEL_GAP_REM).toBe(0.75);
  });

  it('accepts positive integer units', () => {
    expect(isValidHeightUnits(1)).toBe(true);
    expect(isValidHeightUnits(2)).toBe(true);
    expect(isValidHeightUnits(3)).toBe(true);
  });

  it('rejects zero, negative, fractional and NaN units', () => {
    expect(isValidHeightUnits(0)).toBe(false);
    expect(isValidHeightUnits(-1)).toBe(false);
    expect(isValidHeightUnits(1.5)).toBe(false);
    expect(isValidHeightUnits(Number.NaN)).toBe(false);
  });

  it('converts units to a rem height including inter-unit gaps', () => {
    expect(panelHeightRem(1)).toBe(ONE_UNIT_REM);
    expect(panelHeightRem(2)).toBe(TWO_UNITS_REM);
    expect(panelHeightRem(3)).toBe(THREE_UNITS_REM);
  });
});
