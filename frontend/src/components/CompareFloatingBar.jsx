import { Link, useLocation } from 'react-router-dom';
import { GitCompare, X, ArrowRight } from 'lucide-react';
import { useCompare } from '../context/CompareContext';

export default function CompareFloatingBar() {
  const {
    compareItems,
    removeCompare,
    clearCompare,
    compareProjects,
    removeCompareProject,
    clearCompareProjects,
    notice,
    clearNotice,
  } = useCompare();
  const { pathname } = useLocation();

  if (pathname === '/compare' || pathname === '/auth') return null;
  if (compareItems.length === 0 && compareProjects.length === 0 && !notice) return null;

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-3xl space-y-2">
      {notice && (
        <div className="px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs flex items-center justify-between backdrop-blur">
          <span>{notice}</span>
          <button type="button" onClick={clearNotice} className="ml-3 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {compareItems.length > 0 && (
        <div className="glass-panel rounded-2xl px-3.5 py-2.5 shadow-glow-cyan flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300 mr-1">
              <GitCompare className="w-4 h-4" />
              Products ({compareItems.length}/3):
            </span>
            {compareItems.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-navy-800 border border-cyan-500/25 text-[11px] text-slate-200"
              >
                <span className="max-w-[95px] sm:max-w-[130px] truncate">{item.name}</span>
                <button
                  type="button"
                  onClick={() => removeCompare(item.id)}
                  className="text-slate-400 hover:text-rose-300"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={clearCompare}
              className="text-xs text-slate-400 hover:text-slate-200 px-2 py-1"
            >
              Clear
            </button>
            <Link
              to="/compare"
              className="px-3.5 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-navy-950 text-xs font-bold flex items-center gap-1.5 transition"
            >
              Compare Products
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {compareProjects.length > 0 && (
        <div className="glass-panel rounded-2xl px-3.5 py-2.5 shadow-glow-cyan flex flex-wrap items-center justify-between gap-2 border border-electric-400/35">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-electric-400 mr-1">
              <GitCompare className="w-4 h-4" />
              Projects ({compareProjects.length}/3):
            </span>
            {compareProjects.map((proj) => (
              <span
                key={proj.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-navy-800 border border-electric-400/30 text-[11px] text-slate-200"
              >
                <span className="max-w-[95px] sm:max-w-[140px] truncate">{proj.title}</span>
                <button
                  type="button"
                  onClick={() => removeCompareProject(proj.id)}
                  className="text-slate-400 hover:text-rose-300"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={clearCompareProjects}
              className="text-xs text-slate-400 hover:text-slate-200 px-2 py-1"
            >
              Clear
            </button>
            <Link
              to="/compare?tab=projects"
              className="px-3.5 py-1.5 rounded-xl bg-electric-500 hover:bg-electric-600 text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              Compare Projects
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
