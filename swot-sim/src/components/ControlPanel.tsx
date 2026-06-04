import type { ReactNode } from 'react';
import { useSimulationStore } from '../store/simulationStore';

function SliderRow({
  label, value, min, max, step = 1, unit = '', onChange, format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  const display = format ? format(value) : `${value}${unit}`;
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs font-medium text-slate-600">{label}</span>
        <span className="text-xs font-bold text-slate-800 tabular-nums">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-1.5 accent-blue-600"
      />
    </div>
  );
}

function SelectRow<T extends string>({
  label, value, options, onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="mb-3">
      <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value as T)}
        className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

function SectionHeader({ children }: { children: ReactNode }) {
  return (
    <div className="text-xs font-bold text-blue-700 uppercase tracking-wide bg-blue-50 rounded px-2 py-1 mb-2 mt-3">
      {children}
    </div>
  );
}

export default function ControlPanel() {
  const { inputs, updateInput } = useSimulationStore();

  return (
    <div className="bg-white border-r border-slate-200 overflow-y-auto h-full">
      <div className="p-4">
        <h2 className="text-sm font-bold text-slate-700 mb-3">Parameters</h2>

        {/* Raw Water */}
        <SectionHeader>Raw Water</SectionHeader>
        <SliderRow label="Turbidity" value={inputs.rawWater.turbidityNTU} min={0} max={50} unit=" NTU"
          onChange={v => updateInput('rawWater', { turbidityNTU: v })} />
        <SliderRow label="pH" value={inputs.rawWater.pH} min={6} max={9} step={0.1}
          format={v => v.toFixed(1)} onChange={v => updateInput('rawWater', { pH: v })} />
        <SliderRow label="Temperature" value={inputs.rawWater.temperatureC} min={10} max={35} unit="°C"
          onChange={v => updateInput('rawWater', { temperatureC: v })} />
        <SelectRow label="Microbial contamination" value={inputs.rawWater.contamination}
          options={[{ value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }]}
          onChange={v => updateInput('rawWater', { contamination: v })} />
        <SelectRow label="Chlorine demand" value={inputs.rawWater.chlorineDemand}
          options={[{ value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }]}
          onChange={v => updateInput('rawWater', { chlorineDemand: v })} />

        {/* Treatment */}
        <SectionHeader>Treatment</SectionHeader>
        <SliderRow label="Chlorine dose" value={inputs.treatment.chlorineDoseMgL} min={0} max={3} step={0.1}
          format={v => `${v.toFixed(1)} mg/L`} onChange={v => updateInput('treatment', { chlorineDoseMgL: v })} />
        <SliderRow label="Contact time" value={inputs.treatment.contactTimeMin} min={0} max={60} unit=" min"
          onChange={v => updateInput('treatment', { contactTimeMin: v })} />
        <SliderRow label="Chlorinator reliability" value={inputs.treatment.chlorinatorReliabilityPct} min={0} max={100} unit="%"
          onChange={v => updateInput('treatment', { chlorinatorReliabilityPct: v })} />

        {/* Storage Tank */}
        <SectionHeader>Storage Tank</SectionHeader>
        <SliderRow label="Residence time" value={inputs.storageTank.residenceTimeHours} min={0} max={24} unit="h"
          onChange={v => updateInput('storageTank', { residenceTimeHours: v })} />
        <SelectRow label="Tank condition" value={inputs.storageTank.condition}
          options={[{ value: 'clean', label: 'Clean' }, { value: 'variable', label: 'Variable' }, { value: 'dirty', label: 'Dirty' }]}
          onChange={v => updateInput('storageTank', { condition: v })} />
        <SelectRow label="Tank cover" value={inputs.storageTank.cover}
          options={[{ value: 'covered', label: 'Covered' }, { value: 'partial', label: 'Partially covered' }, { value: 'open', label: 'Open' }]}
          onChange={v => updateInput('storageTank', { cover: v })} />

        {/* Distribution */}
        <SectionHeader>Distribution</SectionHeader>
        <SelectRow label="Network length" value={inputs.distribution.networkLength}
          options={[{ value: 'short', label: 'Short' }, { value: 'medium', label: 'Medium' }, { value: 'long', label: 'Long' }]}
          onChange={v => updateInput('distribution', { networkLength: v })} />
        <SelectRow label="Pipe condition" value={inputs.distribution.pipeCondition}
          options={[{ value: 'good', label: 'Good' }, { value: 'minorLeaks', label: 'Minor leaks' }, { value: 'frequentBreaks', label: 'Frequent breaks' }]}
          onChange={v => updateInput('distribution', { pipeCondition: v })} />
        <SelectRow label="Supply mode" value={inputs.distribution.supplyMode}
          options={[{ value: 'continuous', label: 'Continuous' }, { value: 'dailyIntermittent', label: 'Daily intermittent' }, { value: 'irregularIntermittent', label: 'Irregular intermittent' }]}
          onChange={v => updateInput('distribution', { supplyMode: v })} />
        <SelectRow label="Pressure" value={inputs.distribution.pressure}
          options={[{ value: 'positive', label: 'Positive' }, { value: 'low', label: 'Low pressure' }, { value: 'negativeEvents', label: 'Negative-pressure events' }]}
          onChange={v => updateInput('distribution', { pressure: v })} />

        {/* Tapstand */}
        <SectionHeader>Tapstand</SectionHeader>
        <SelectRow label="Tapstand position" value={inputs.tapstand.position}
          options={[{ value: 'near', label: 'Near (close to tank)' }, { value: 'middle', label: 'Middle (mid-network)' }, { value: 'far', label: 'Far (end of line)' }]}
          onChange={v => updateInput('tapstand', { position: v })} />

        {/* Collection */}
        <SectionHeader>Collection</SectionHeader>
        <SelectRow label="Collection container" value={inputs.collection.containerType}
          options={[
            { value: 'narrowNeck', label: 'Narrow-neck jerrycan' },
            { value: 'coveredBucket', label: 'Covered bucket' },
            { value: 'openBucket', label: 'Open bucket' },
            { value: 'mixed', label: 'Mixed' },
          ]}
          onChange={v => updateInput('collection', { containerType: v })} />
        <SelectRow label="Container cleanliness" value={inputs.collection.containerCleanliness}
          options={[{ value: 'clean', label: 'Clean' }, { value: 'variable', label: 'Variable' }, { value: 'dirty', label: 'Dirty' }]}
          onChange={v => updateInput('collection', { containerCleanliness: v })} />
        <SliderRow label="Journey time" value={inputs.collection.journeyTimeMin} min={0} max={60} unit=" min"
          onChange={v => updateInput('collection', { journeyTimeMin: v })} />
        <SliderRow label="Alternative source use" value={inputs.collection.alternativeSourceUsePct} min={0} max={100} unit="%"
          onChange={v => updateInput('collection', { alternativeSourceUsePct: v })} />

        {/* Household */}
        <SectionHeader>Household Storage</SectionHeader>
        <SliderRow label="Storage duration" value={inputs.household.storageDurationHours} min={0} max={48} unit="h"
          onChange={v => updateInput('household', { storageDurationHours: v })} />
        <SliderRow label="Safe storage proportion" value={inputs.household.safeStoragePct} min={0} max={100} unit="%"
          onChange={v => updateInput('household', { safeStoragePct: v })} />
        <SliderRow label="Cup dipping proportion" value={inputs.household.cupDippingPct} min={0} max={100} unit="%"
          onChange={v => updateInput('household', { cupDippingPct: v })} />

        {/* Acceptability */}
        <SectionHeader>Acceptability</SectionHeader>
        <SliderRow label="Taste/odour threshold" value={inputs.acceptability.tasteThresholdMgL} min={0.5} max={2.5} step={0.1}
          format={v => `${v.toFixed(1)} mg/L`}
          onChange={v => updateInput('acceptability', { tasteThresholdMgL: v })} />
      </div>
    </div>
  );
}
