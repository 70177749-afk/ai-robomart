import { Cpu } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading RoboMart data...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-slate-300">
      <div className="relative flex items-center justify-center w-14 h-14 mb-4">
        <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />
        <Cpu className="w-6 h-6 text-cyan-400 animate-pulse" />
      </div>
      <p className="text-sm font-medium text-slate-400">{label}</p>
    </div>
  );
}
