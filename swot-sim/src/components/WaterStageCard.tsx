import type { StageOutput } from '../types';

const STAGE_ICONS: Record<string, string> = {
  raw: '/assets/Scenes_PNG/Abstraction - Borehole 1.png',
  treatment: '/assets/Scenes_PNG/Water Plant - Emergency Plant.png',
  tank: '/assets/Scenes_PNG/Water Chain - Water Tank 1.png',
  distribution: '/assets/Scenes_PNG/Distribution - Pipe 1.png',
  tapstand: '/assets/Scenes_PNG/Water Chain - Water Points - Tap 1.png',
  collection: '/assets/Scenes_PNG/Storage - Jerrycan 1.png',
  household: '/assets/Scenes_PNG/Shelter - House 1.png',
  consumption: '/assets/Scenes_PNG/Shelter - House 3.png',
};

const RISK_COLOURS: Record<string, string> = {
  lower: 'border-green-400 bg-green-50',
  moderate: 'border-amber-400 bg-amber-50',
  higher: 'border-red-400 bg-red-50',
};

const RISK_BADGE: Record<string, string> = {
  lower: 'bg-green-100 text-green-800',
  moderate: 'bg-amber-100 text-amber-800',
  higher: 'bg-red-100 text-red-800',
};

const TASTE_BADGE: Record<string, string> = {
  none: 'bg-slate-100 text-slate-500',
  low: 'bg-green-100 text-green-700',
  possible: 'bg-amber-100 text-amber-700',
  high: 'bg-red-100 text-red-700',
};

const TASTE_LABEL: Record<string, string> = {
  none: 'No taste concern',
  low: 'Low taste concern',
  possible: 'Possible taste concern',
  high: 'High taste concern',
};

const CHEM_BADGE: Record<string, string> = {
  low: 'bg-slate-100 text-slate-500',
  moderate: 'bg-amber-100 text-amber-700',
  high: 'bg-red-100 text-red-700',
};

export default function WaterStageCard({ stage }: { stage: StageOutput }) {
  return (
    <div className={`flex flex-col rounded-xl border-2 ${RISK_COLOURS[stage.microbialRisk]} shadow-sm min-w-[140px] max-w-[160px] p-3 gap-2`}>
      {/* Icon */}
      <div className="flex justify-center">
        <img
          src={STAGE_ICONS[stage.stageId]}
          alt={stage.stageName}
          className="h-14 w-14 object-contain"
          onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />
      </div>

      {/* Stage name */}
      <div className="text-center text-xs font-bold text-slate-700 leading-tight">{stage.stageName}</div>

      {/* FRC */}
      {stage.frcMgL !== null ? (
        <div className="text-center">
          <div className="text-lg font-black tabular-nums" style={{ color: stage.frcMgL >= 0.2 ? '#16a34a' : stage.frcMgL > 0 ? '#d97706' : '#dc2626' }}>
            {stage.frcMgL.toFixed(2)}
          </div>
          <div className="text-[10px] text-slate-500">mg/L FRC</div>
        </div>
      ) : (
        <div className="text-center text-xs text-slate-400 italic">No chlorine applied</div>
      )}

      {/* Badges */}
      <div className="flex flex-col gap-1">
        <span className={`text-[10px] rounded px-1.5 py-0.5 font-medium text-center ${RISK_BADGE[stage.microbialRisk]}`}>
          {stage.microbialRisk.charAt(0).toUpperCase() + stage.microbialRisk.slice(1)} microbial risk
        </span>
        <span className={`text-[10px] rounded px-1.5 py-0.5 font-medium text-center ${CHEM_BADGE[stage.chemistryRisk]}`}>
          {stage.chemistryRisk.charAt(0).toUpperCase() + stage.chemistryRisk.slice(1)} Cl demand
        </span>
        <span className={`text-[10px] rounded px-1.5 py-0.5 font-medium text-center ${TASTE_BADGE[stage.tasteOdour]}`}>
          {TASTE_LABEL[stage.tasteOdour]}
        </span>
      </div>

      {/* Warnings */}
      {stage.warnings.length > 0 && (
        <div className="flex flex-col gap-1">
          {stage.warnings.map((w, i) => (
            <div key={i} className="text-[9px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5 leading-snug">
              ⚠ {w}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
