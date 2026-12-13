import type { WaveFormType } from '@axiom/audio-engine';

const SAW_SLOPE = 2;
const SAW_OFFSET = 1;
const SQUARE_DUTY = 0.5;
const TRIANGLE_QUARTER = 0.25;
const TRIANGLE_THREE_QUARTERS = 0.75;
const TRIANGLE_SLOPE = 4;
const TRIANGLE_DESCENT_OFFSET = 2;
const TRIANGLE_WRAP_OFFSET = 4;

/** Normalized sample of one waveform period; `phase` 0..1 maps to -1..1. */
export function waveformSample(type: WaveFormType, phase: number): number {
  const p = phase - Math.floor(phase);
  switch (type) {
    case 'sawtooth':
      return SAW_SLOPE * p - SAW_OFFSET;
    case 'sine':
      return Math.sin(2 * Math.PI * p);
    case 'square':
      return p < SQUARE_DUTY ? 1 : -1;
    case 'triangle':
      if (p < TRIANGLE_QUARTER) {
        return TRIANGLE_SLOPE * p;
      }
      if (p < TRIANGLE_THREE_QUARTERS) {
        return TRIANGLE_DESCENT_OFFSET - TRIANGLE_SLOPE * p;
      }
      return TRIANGLE_SLOPE * p - TRIANGLE_WRAP_OFFSET;
  }
}
