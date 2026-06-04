import { create } from 'zustand';
import type { SimulationInputs, SimulationResult } from '../types';
import { DEFAULT_INPUTS } from '../data/scenarios';
import { runSimulation } from '../model/simulation';

type SimulationStore = {
  inputs: SimulationInputs;
  result: SimulationResult;
  setInputs: (inputs: SimulationInputs) => void;
  updateInput: <K extends keyof SimulationInputs>(group: K, values: Partial<SimulationInputs[K]>) => void;
  resetToScenario: (inputs: SimulationInputs) => void;
};

const initialResult = runSimulation(DEFAULT_INPUTS);

export const useSimulationStore = create<SimulationStore>((set) => ({
  inputs: DEFAULT_INPUTS,
  result: initialResult,

  setInputs: (inputs) => set({ inputs, result: runSimulation(inputs) }),

  updateInput: (group, values) =>
    set((state) => {
      const newInputs = {
        ...state.inputs,
        [group]: { ...state.inputs[group], ...values },
      };
      return { inputs: newInputs, result: runSimulation(newInputs) };
    }),

  resetToScenario: (inputs) => set({ inputs, result: runSimulation(inputs) }),
}));
