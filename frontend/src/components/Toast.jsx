import { CheckCircle2, Info, XCircle, X } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose }) {
  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />,
    info: <Info className="w-4 h-4 text-indigo-500 shrink-0" />,
    error: <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
  };

  const borders = {
    success: 'border-emerald-500/10 dark:border-emerald-500/20 bg-emerald-500/[0.03]',
    info: 'border-indigo-500/10 dark:border-indigo-500/20 bg-indigo-500/[0.03]',
    error: 'border-rose-500/10 dark:border-rose-500/20 bg-rose-500/[0.03]'
  };

  return (
    <div className={`fixed bottom-6 right-6 flex items-center gap-3 bg-brand-surface border ${borders[type]} shadow-premium-lg px-4 py-3.5 rounded-xl animate-modal-pop z-50 min-w-[300px] max-w-sm`}>
      <div className="flex items-center gap-2.5 flex-1">
        {icons[type]}
        <span className="text-sm font-semibold text-brand-heading leading-tight">{message}</span>
      </div>
      {onClose && (
        <button 
          onClick={onClose} 
          className="p-1 rounded-md text-brand-muted hover:text-brand-heading hover:bg-brand-elevated transition-colors"
          title="Close notification"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
