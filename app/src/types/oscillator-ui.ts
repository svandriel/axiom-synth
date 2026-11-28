export type OscillatorEngineId = 'classic' | 'sync' | 'pd' | 'spec';
export type OscillatorEngineParams = [number, number, number];
export type OscillatorUiState = {
  on: boolean;
  engine: OscillatorEngineId;
  engineParams: Record<'sync' | 'pd' | 'spec', OscillatorEngineParams>;
};

const DEFAULT_OSCILLATOR_ON = true;
const DEFAULT_OSCILLATOR_ENGINE: OscillatorEngineId = 'classic';

const SYNC_RATIO_DEFAULT = 0.55;
const SYNC_AMOUNT_DEFAULT = 0.72;
const SYNC_SMOOTH_DEFAULT = 0.3;
const PD_BEND_DEFAULT = 0.22;
const PD_SKEW_DEFAULT = 0.5;
const PD_MIX_DEFAULT = 0.8;
const SPEC_TILT_DEFAULT = 0.5;
const SPEC_SHIFT_DEFAULT = 0.4;
const SPEC_MIX_DEFAULT = 0.7;

export function createOscillatorUiState(): OscillatorUiState {
  return {
    on: DEFAULT_OSCILLATOR_ON,
    engine: DEFAULT_OSCILLATOR_ENGINE,
    engineParams: {
      sync: [SYNC_RATIO_DEFAULT, SYNC_AMOUNT_DEFAULT, SYNC_SMOOTH_DEFAULT],
      pd: [PD_BEND_DEFAULT, PD_SKEW_DEFAULT, PD_MIX_DEFAULT],
      spec: [SPEC_TILT_DEFAULT, SPEC_SHIFT_DEFAULT, SPEC_MIX_DEFAULT],
    },
  };
}

export const OSCILLATOR_ENGINES: Array<{
  id: OscillatorEngineId;
  label: string;
}> = [
  { id: 'classic', label: 'CLASSIC' },
  { id: 'sync', label: 'SYNC' },
  { id: 'pd', label: 'PD' },
  { id: 'spec', label: 'SPEC' },
];
