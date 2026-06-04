import { useState } from 'react';
import { EVIDENCE_SECTIONS } from '../data/evidence';

export default function EvidencePanel({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 sticky top-0 bg-white">
          <div>
            <h2 className="text-base font-bold text-slate-800">Evidence &amp; Assumptions</h2>
            <p className="text-xs text-slate-500 mt-0.5">How this simulator is built and where it simplifies</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl font-bold leading-none">✕</button>
        </div>

        <div className="px-6 py-4">
          <div className="bg-amber-50 border border-amber-200 rounded-md px-4 py-3 text-xs text-amber-800 mb-5 leading-relaxed">
            <strong>Important:</strong> All calculations in this simulator are illustrative and simplified for educational purposes. They are not valid for operational chlorine dosing decisions or water safety planning. Real water safety decisions must be based on field monitoring data and qualified technical judgement.
          </div>

          <div className="space-y-2">
            {EVIDENCE_SECTIONS.map(section => (
              <div key={section.id} className="border border-slate-200 rounded-lg overflow-hidden">
                <button
                  className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                  onClick={() => setOpen(open === section.id ? null : section.id)}
                >
                  <span className="text-sm font-semibold text-slate-700">{section.title}</span>
                  <span className="text-slate-400 text-lg leading-none">{open === section.id ? '−' : '+'}</span>
                </button>
                {open === section.id && (
                  <div className="px-4 py-3 space-y-3">
                    <p className="text-xs text-slate-600 leading-relaxed">{section.explanation}</p>
                    <div className="bg-blue-50 rounded px-3 py-2 text-xs text-blue-700 leading-relaxed">
                      <strong>Simplification in this app:</strong> {section.simplification}
                    </div>
                    {section.links.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {section.links.map(link => (
                          <a
                            key={link.url}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 underline hover:text-blue-800"
                          >
                            {link.label} ↗
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
