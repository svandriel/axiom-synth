import type { FilterType } from '@axiom/audio-engine';

const MIN_FREQ_HZ = 20;
const MAX_FREQ_HZ = 20000;
const SLOPE_EXPONENT_12_DB = 2;
const SLOPE_EXPONENT_24_DB = 4;
const RESONANCE_BUMP_AMOUNT = 4;
const RESONANCE_BUMP_LOG_WIDTH = 0.05;
const BANDPASS_Q_RESONANCE_FACTOR = 8;
const NOTCH_Q = 1.5;
const MIN_DB = -48;
const MAX_DB = 18;

function slopeExponent(type: FilterType): number {
  return type.endsWith('24') ? SLOPE_EXPONENT_24_DB : SLOPE_EXPONENT_12_DB;
}

export function filterResponseDb(
  type: FilterType,
  cutoffHz: number,
  resonance: number,
  x: number,
): number {
  const position = Math.min(1, Math.max(0, x));
  const frequency = MIN_FREQ_HZ * Math.pow(MAX_FREQ_HZ / MIN_FREQ_HZ, position);
  const ratio = frequency / cutoffHz;

  let magnitude: number;
  if (type.startsWith('lowpass')) {
    const n = slopeExponent(type);
    magnitude = 1 / Math.sqrt(1 + Math.pow(ratio, 2 * n));
  } else if (type.startsWith('highpass')) {
    const n = slopeExponent(type);
    magnitude = 1 / Math.sqrt(1 + Math.pow(1 / ratio, 2 * n));
  } else if (type === 'bandpass') {
    const q = 1 + resonance * BANDPASS_Q_RESONANCE_FACTOR;
    const z = q * (ratio - 1 / ratio);
    magnitude = 1 / Math.sqrt(1 + z * z);
  } else if (type === 'notch') {
    const z = NOTCH_Q * (ratio - 1 / ratio);
    magnitude = Math.abs(z) / Math.sqrt(1 + z * z);
  } else {
    magnitude = 1;
  }

  if (type.startsWith('lowpass') || type.startsWith('highpass')) {
    const bump =
      1 +
      resonance *
        RESONANCE_BUMP_AMOUNT *
        Math.exp(-(Math.pow(Math.log2(ratio), 2) / RESONANCE_BUMP_LOG_WIDTH));
    magnitude *= bump;
  }

  const decibels = 20 * Math.log10(Math.max(magnitude, 1e-4));
  return Math.min(MAX_DB, Math.max(MIN_DB, decibels));
}
