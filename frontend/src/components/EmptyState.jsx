import { SearchX } from 'lucide-react';

export default function EmptyState({
  icon: Icon = SearchX,
  title = 'Nothing found',
  description = 'Try adjusting your search or filter criteria.',
  action,
}) {
  return (
    <div className="glass-panel rounded-2xl p-10 text-center max-w-lg mx-auto my-8">
      <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center mx-auto mb-4">
        <Icon className="w-7 h-7 text-cyan-400" />
      </div>
      <h3 className="text-lg font-display font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-slate-400 mb-5">{description}</p>
      {action}
    </div>
  );
}
