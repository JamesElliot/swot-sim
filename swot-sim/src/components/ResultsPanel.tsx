import { useSimulationStore } from '../store/simulationStore';

const TASTE_LABEL: Record<string, string> = {
  none: 'None',
  low: 'Low',
  possible: 'Possible',
  high: 'High',
};

const TASTE_COLOUR: Record<string, string> = {
  none: 'text-slate-500',
  low: 'text-green-700',
  possible: 'text-amber-700',
  high: 'text-red-700',
};

const TAPSTAND_ROWS = [
  { key: 'near', label: 'Near (close to tank)' },
  { key: 'middle', label: 'Middle (mid-network)' },
  { key: 'far', label: 'Far (end of line)' },
] as const;

export default function ResultsPanel() {
  const { result } = useSimulationStore();
  const { summary, tapstandFRC, stages } = result;
  const consumptionStage = stages.find(s => s.stageId === 'consumption');

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
      <h3 className="text-sm font-bold text-slate-700 mb-4">Results Summary</h3>

      {/* Tapstand FRC table */}
      <div className="mb-4">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">FRC at Tapstand</div>
        <div className="divide-y divide-slate-100 rounded-lg border border-slate-100 overflow-hidden">
          {TAPSTAND_ROWS.map(row => {
            const frc = tapstandFRC[row.key];
            const ok = frc >= 0.2;
            return (
              <div key={row.key} className="flex justify-between items-center px-3 py-2 bg-white">
                <span className="text-xs text-slate-600">{row.label}</span>
                <span className={`text-sm font-bold tabular-nums ${ok ? 'text-green-700' : 'text-red-600'}`}>
                  {frc.toFixed(2)} mg/L
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Household summary */}
      <div className="mb-4">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Household Outcomes</div>
        <div className="grid grid-cols-2 gap-2">
          <MetricCard
            label="Protected (≥0.2 mg/L)"
            value={`${summary.pctProtected}%`}
            good={summary.pctProtected >= 80}
            warn={summary.pctProtected >= 50}
          />
          <MetricCard
            label="Very low FRC (<0.1 mg/L)"
            value={`${summary.pctVeryLow}%`}
            good={summary.pctVeryLow < 10}
            warn={summary.pctVeryLow < 30}
            invertColour
          />
          <MetricCard
            label="Median FRC"
            value={`${summary.medianFRC.toFixed(2)} mg/L`}
            good={summary.medianFRC >= 0.2}
            warn={summary.medianFRC >= 0.1}
          />
          <div className="bg-slate-50 rounded-lg px-3 py-2">
            <div className="text-[10px] text-slate-500 mb-0.5">Taste/odour concern</div>
            <div className={`text-sm font-bold ${TASTE_COLOUR[summary.tasteOdourConcern]}`}>
              {TASTE_LABEL[summary.tasteOdourConcern]}
            </div>
          </div>
        </div>
      </div>

      {/* Microbial risk */}
      {consumptionStage && (
        <div className="mb-4">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Microbial Risk at Consumption</div>
          <MicrobialBadge risk={consumptionStage.microbialRisk} />
        </div>
      )}

      {/* Interpretation */}
      <div className="bg-blue-50 rounded-lg border border-blue-100 p-3">
        <div className="text-xs font-semibold text-blue-700 mb-1">Interpretation</div>
        <p className="text-xs text-blue-900 leading-relaxed">{summary.interpretation}</p>
      </div>
    </div>
  );
}

function MetricCard({ label, value, good, warn, invertColour = false }: {
  label: string; value: string; good: boolean; warn: boolean; invertColour?: boolean;
}) {
  const colour = invertColour
    ? good ? 'text-green-700' : warn ? 'text-amber-700' : 'text-red-700'
    : good ? 'text-green-700' : warn ? 'text-amber-700' : 'text-red-700';
  return (
    <div className="bg-slate-50 rounded-lg px-3 py-2">
      <div className="text-[10px] text-slate-500 mb-0.5">{label}</div>
      <div className={`text-sm font-bold tabular-nums ${colour}`}>{value}</div>
    </div>
  );
}

function MicrobialBadge({ risk }: { risk: string }) {
  const styles: Record<string, string> = {
    lower: 'bg-green-100 text-green-800 border-green-200',
    moderate: 'bg-amber-100 text-amber-800 border-amber-200',
    higher: 'bg-red-100 text-red-800 border-red-200',
  };
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${styles[risk] ?? ''}`}>
      {risk.charAt(0).toUpperCase() + risk.slice(1)} risk
    </span>
  );
}
