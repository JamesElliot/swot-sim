import { useState } from 'react';
import { SCENARIOS } from '../data/scenarios';
import { useSimulationStore } from '../store/simulationStore';
import EvidencePanel from './EvidencePanel';

export default function AppHeader() {
  const { resetToScenario, inputs } = useSimulationStore();
  const [showEvidence, setShowEvidence] = useState(false);

  const currentScenario = SCENARIOS.find(s =>
    JSON.stringify(s.inputs) === JSON.stringify(inputs)
  )?.id ?? '';

  function handleScenario(id: string) {
    const scenario = SCENARIOS.find(s => s.id === id);
    if (scenario) resetToScenario(scenario.inputs);
  }

  return (
    <>
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-screen-2xl mx-auto flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800 leading-tight">
              Safe Water Chain Simulator
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Explore how water quality changes from source to household consumption
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-slate-600 whitespace-nowrap">Scenario:</label>
              <select
                value={currentScenario}
                onChange={e => handleScenario(e.target.value)}
                className="text-sm border border-slate-300 rounded-md px-3 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {SCENARIOS.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => handleScenario('default')}
              className="text-sm px-3 py-1.5 border border-slate-300 rounded-md text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Reset
            </button>
            <button
              onClick={() => setShowEvidence(true)}
              className="text-sm px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Evidence &amp; Assumptions
            </button>
          </div>
        </div>
        <div className="max-w-screen-2xl mx-auto mt-2">
          <div className="bg-amber-50 border border-amber-200 rounded-md px-4 py-2 text-xs text-amber-800">
            <strong>Training tool only.</strong> All calculations are illustrative and simplified for educational purposes. Do not use for operational chlorine dosing decisions.
          </div>
        </div>
      </header>

      {showEvidence && <EvidencePanel onClose={() => setShowEvidence(false)} />}
    </>
  );
}
