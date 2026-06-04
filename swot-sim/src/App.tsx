import AppHeader from './components/AppHeader';
import ControlPanel from './components/ControlPanel';
import WaterChain from './components/WaterChain';
import HouseholdDotPlot from './components/HouseholdDotPlot';
import ResultsPanel from './components/ResultsPanel';
import SWOTTargetPanel from './components/SWOTTargetPanel';
import './index.css';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <AppHeader />

      <div className="flex flex-1" style={{ height: 'calc(100vh - 112px)' }}>
        {/* Left: Control panel */}
        <div className="w-64 shrink-0 overflow-y-auto border-r border-slate-200 bg-white">
          <ControlPanel />
        </div>

        {/* Centre + right: main content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Water chain */}
          <WaterChain />

          {/* Lower section: dot plot + results side by side */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            <div className="xl:col-span-2">
              <HouseholdDotPlot />
            </div>
            <div className="xl:col-span-1">
              <ResultsPanel />
            </div>
          </div>

          {/* SWOT target */}
          <SWOTTargetPanel />

          {/* Footer */}
          <footer className="text-center text-xs text-slate-400 py-4 border-t border-slate-200">
            Safe Water Chain Simulator — Training tool only. Not for operational use.
          </footer>
        </div>
      </div>
    </div>
  );
}
