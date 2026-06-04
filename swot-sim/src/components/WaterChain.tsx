import { Fragment } from 'react';
import { useSimulationStore } from '../store/simulationStore';
import WaterStageCard from './WaterStageCard';

export default function WaterChain() {
  const { result } = useSimulationStore();
  const { stages } = result;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 overflow-x-auto">
      <div className="flex items-start gap-2 min-w-max">
        {stages.map((stage, i) => (
          <Fragment key={stage.stageId}>
            <WaterStageCard stage={stage} />
            {i < stages.length - 1 && (
              <div className="flex items-center self-center mt-[-20px]">
                <svg width="28" height="16" viewBox="0 0 28 16" fill="none" className="text-blue-300">
                  <path d="M0 8 H22" stroke="currentColor" strokeWidth="2" />
                  <path d="M18 3 L26 8 L18 13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
