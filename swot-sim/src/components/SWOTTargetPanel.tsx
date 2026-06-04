import React, { useState } from 'react';
import { useSimulationStore } from '../store/simulationStore';
import { computeSwotTarget } from '../model/swotTarget';

const TASTE_LABEL: Record<string, string> = {
  none: 'None',
  low: 'Low',
  possible: 'Moderate',
  high: 'High',
};

const TASTE_COLOUR: Record<string, string> = {
  none: 'text-green-700',
  low: 'text-green-700',
  possible: 'text-amber-700',
  high: 'text-red-700',
};

export default function SWOTTargetPanel() {
  const { inputs } = useSimulationStore();
  const [show, setShow] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof computeSwotTarget> | null>(null);

  function handleShow() {
    if (!show) {
      setResult(computeSwotTarget(inputs));
      setShow(true);
    } else {
      setShow(false);
    }
  }

  // Recompute when shown and inputs change
  React.useEffect(() => {
    if (show) setResult(computeSwotTarget(inputs));
  }, [inputs, show]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-700">SWOT Target Demonstration</h3>
          <p className="text-xs text-slate-500 mt-0.5">Estimate the tapstand FRC target needed for community protection</p>
        </div>
        <button
          onClick={handleShow}
          className={`text-sm px-4 py-2 rounded-lg font-medium transition-colors ${show ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
        >
          {show ? 'Hide' : 'Show SWOT target'}
        </button>
      </div>

      {show && result && (
        <div className="space-y-4">
          {/* Current state */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-[10px] text-slate-500 uppercase tracking-wide mb-1">Current tapstand FRC</div>
              <div className={`text-xl font-black tabular-nums ${result.currentTapstandFRC >= 0.2 ? 'text-green-700' : 'text-red-600'}`}>
                {result.currentTapstandFRC.toFixed(2)} mg/L
              </div>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-[10px] text-slate-500 uppercase tracking-wide mb-1">Current household protection</div>
              <div className={`text-xl font-black tabular-nums ${result.currentPctProtected >= 80 ? 'text-green-700' : result.currentPctProtected >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                {result.currentPctProtected}%
              </div>
            </div>
          </div>

          {/* Suggested target */}
          {result.achievable ? (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="text-xs font-bold text-blue-700 uppercase tracking-wide mb-2">Suggested tapstand target range</div>
              <div className="text-2xl font-black text-blue-800 tabular-nums mb-1">
                {result.suggestedTargetMin.toFixed(2)}–{result.suggestedTargetMax.toFixed(2)} mg/L
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div>
                  <div className="text-[10px] text-blue-600">Expected household protection</div>
                  <div className="text-lg font-bold text-blue-800">{result.expectedPctProtected}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-blue-600">Taste/odour concern at target</div>
                  <div className={`text-lg font-bold ${TASTE_COLOUR[result.tasteOdourConcern]}`}>
                    {TASTE_LABEL[result.tasteOdourConcern]}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="text-sm font-bold text-red-700 mb-1">Target not achievable</div>
              <p className="text-xs text-red-600">
                Even with a tapstand FRC of {(1.5).toFixed(1)} mg/L, the current household storage and collection conditions make it difficult to achieve ≥80% protection at consumption. Improving household storage practices is needed.
              </p>
            </div>
          )}

          {/* Disclaimer */}
          <div className="bg-amber-50 border border-amber-200 rounded-md p-3 text-xs text-amber-800 leading-relaxed">
            <strong>Illustrative only.</strong> This is a training calculation using simplified model rules. Real SWOT targets are derived from paired tapstand–household monitoring data and context-specific model calibration. Do not use this output for operational chlorination decisions.
          </div>
        </div>
      )}
    </div>
  );
}
