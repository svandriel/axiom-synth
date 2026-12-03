import { describe, expect, it } from 'vitest';
import { filterResponseDb } from './filter-response';

const MIN_FREQ_HZ = 20;
const MAX_FREQ_HZ = 20000;

/** Normalized log-frequency 0..1 for a frequency inside 20 Hz..20 kHz. */
function xAt(hz: number) {
  return Math.log(hz / MIN_FREQ_HZ) / Math.log(MAX_FREQ_HZ / MIN_FREQ_HZ);
}

describe('filter response', () => {
  it('attenuates more above cutoff with lowpass24 than lowpass12', () => {
    const cutoff = 1000;
    const above = xAt(2000);
    const lp12 = filterResponseDb('lowpass12', cutoff, 0, above);
    const lp24 = filterResponseDb('lowpass24', cutoff, 0, above);
    expect(lp24).toBeLessThan(lp12);
  });

  it('attenuates more below cutoff with highpass24 than highpass12', () => {
    const cutoff = 1000;
    const below = xAt(500);
    const hp12 = filterResponseDb('highpass12', cutoff, 0, below);
    const hp24 = filterResponseDb('highpass24', cutoff, 0, below);
    expect(hp24).toBeLessThan(hp12);
  });

  it('shows higher bandpass magnitude near cutoff than far below', () => {
    const cutoff = 1000;
    const near = xAt(cutoff);
    const far = xAt(20);
    expect(filterResponseDb('bandpass', cutoff, 0.5, near)).toBeGreaterThan(
      filterResponseDb('bandpass', cutoff, 0.5, far),
    );
  });

  it('shows lower notch magnitude at cutoff than far below', () => {
    const cutoff = 1000;
    const at = xAt(cutoff);
    const far = xAt(20);
    expect(filterResponseDb('notch', cutoff, 0.5, at)).toBeLessThan(
      filterResponseDb('notch', cutoff, 0.5, far),
    );
  });

  it('raises lowpass magnitude near cutoff when resonance increases', () => {
    const cutoff = 1000;
    const near = xAt(cutoff);
    expect(filterResponseDb('lowpass12', cutoff, 0.8, near)).toBeGreaterThan(
      filterResponseDb('lowpass12', cutoff, 0, near),
    );
  });

  it('clamps output to the -48..+18 dB display range', () => {
    const deep = filterResponseDb('notch', 1000, 0.5, xAt(1000));
    const peaked = filterResponseDb('lowpass24', 1000, 1, xAt(1000));
    expect(deep).toBeGreaterThanOrEqual(-48);
    expect(deep).toBeLessThanOrEqual(18);
    expect(peaked).toBeGreaterThanOrEqual(-48);
    expect(peaked).toBeLessThanOrEqual(18);
  });
});
