import { useMemo } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useSimulationStore } from '../store/simulationStore';
import type { HouseholdOutcome } from '../types';

const POSITION_COLOUR: Record<string, string> = {
  near: '#3b82f6',
  middle: '#8b5cf6',
  far: '#f59e0b',
};

function CustomDot(props: any) {
  const { cx, cy, payload } = props as { cx: number; cy: number; payload: HouseholdOutcome };
  const colour = payload.usesAlternativeSource
    ? '#94a3b8'
    : payload.protected
    ? POSITION_COLOUR[payload.tapstandPosition]
    : '#ef4444';

  return <circle cx={cx} cy={cy} r={4} fill={colour} fillOpacity={0.75} stroke="none" />;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d: HouseholdOutcome = payload[0].payload;
  return (
    <div className="bg-white border border-slate-200 rounded shadow-lg p-3 text-xs">
      <div className="font-bold text-slate-700 mb-1">Household #{d.id + 1}</div>
      <div>Tapstand: {d.tapstandPosition}</div>
      <div>FRC at consumption: <strong>{d.frcAtConsumptionMgL.toFixed(2)} mg/L</strong></div>
      <div>Storage: {d.storageDurationHours.toFixed(1)}h</div>
      <div>Container: {d.containerType}</div>
      <div>Cup dipping: {d.cupDipping ? 'Yes' : 'No'}</div>
      {d.usesAlternativeSource && <div className="text-slate-500 mt-1">Uses alternative source</div>}
    </div>
  );
};

export default function HouseholdDotPlot() {
  const { result } = useSimulationStore();
  const { households, summary } = result;

  const data = useMemo(() =>
    households.map((h, i) => ({ ...h, x: i })),
    [households]
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-700">Household FRC at Consumption</h3>
          <p className="text-xs text-slate-500 mt-0.5">200 simulated households — same system, different behaviours</p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full inline-block" style={{ background: '#3b82f6' }}></span> Near tapstand (protected)
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full inline-block" style={{ background: '#8b5cf6' }}></span> Middle tapstand (protected)
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full inline-block" style={{ background: '#f59e0b' }}></span> Far tapstand (protected)
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full inline-block bg-red-400"></span> FRC &lt;0.2 mg/L
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full inline-block bg-slate-300"></span> Alt. source
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <ScatterChart margin={{ top: 5, right: 20, bottom: 20, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            type="number"
            dataKey="x"
            name="Household"
            domain={[0, 199]}
            tick={false}
            axisLine={false}
            label={{ value: 'Households (n=200)', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#94a3b8' }}
          />
          <YAxis
            type="number"
            dataKey="frcAtConsumptionMgL"
            name="FRC"
            domain={[0, 'auto']}
            tickFormatter={v => `${v.toFixed(1)}`}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            label={{ value: 'FRC mg/L', angle: -90, position: 'insideLeft', offset: 10, fontSize: 11, fill: '#94a3b8' }}
          />
          <ReferenceLine y={0.2} stroke="#16a34a" strokeDasharray="4 4" strokeWidth={2}
            label={{ value: '0.2 mg/L', position: 'right', fontSize: 10, fill: '#16a34a' }} />
          <ReferenceLine y={0.1} stroke="#dc2626" strokeDasharray="4 4" strokeWidth={1.5}
            label={{ value: '0.1 mg/L', position: 'right', fontSize: 10, fill: '#dc2626' }} />
          <Tooltip content={<CustomTooltip />} />
          <Scatter data={data} shape={<CustomDot />} />
        </ScatterChart>
      </ResponsiveContainer>

      <div className="mt-3 flex flex-wrap gap-4">
        <Stat label="Protected (≥0.2 mg/L)" value={`${summary.pctProtected}%`}
          colour={summary.pctProtected >= 80 ? 'text-green-700' : summary.pctProtected >= 50 ? 'text-amber-700' : 'text-red-700'} />
        <Stat label="Very low (<0.1 mg/L)" value={`${summary.pctVeryLow}%`}
          colour={summary.pctVeryLow > 30 ? 'text-red-700' : 'text-slate-600'} />
        <Stat label="Median FRC" value={`${summary.medianFRC.toFixed(2)} mg/L`} colour="text-slate-700" />
      </div>
    </div>
  );
}

function Stat({ label, value, colour }: { label: string; value: string; colour: string }) {
  return (
    <div className="text-center bg-slate-50 rounded-lg px-4 py-2 min-w-[120px]">
      <div className={`text-2xl font-black tabular-nums ${colour}`}>{value}</div>
      <div className="text-[11px] text-slate-500 mt-0.5">{label}</div>
    </div>
  );
}
