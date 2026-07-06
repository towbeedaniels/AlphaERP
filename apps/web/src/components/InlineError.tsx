import { AlertTriangle, RefreshCw, X } from 'lucide-react';

interface InlineErrorProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  variant?: 'error' | 'warning';
}

export default function InlineError({
  title,
  message,
  onRetry,
  onDismiss,
  variant = 'error',
}: InlineErrorProps) {
  const colorClasses = variant === 'error'
    ? 'bg-red-50 border-red-200 text-red-800'
    : 'bg-amber-50 border-amber-200 text-amber-800';
  const iconClasses = variant === 'error' ? 'text-red-500' : 'text-amber-500';
  const buttonClasses = variant === 'error'
    ? 'text-red-700 hover:bg-red-100'
    : 'text-amber-700 hover:bg-amber-100';

  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-lg border ${colorClasses}`}>
      <AlertTriangle className={`w-5 h-5 mt-0.5 flex-shrink-0 ${iconClasses}`} />
      <div className="flex-1 min-w-0">
        {title && <h3 className="text-sm font-semibold">{title}</h3>}
        <p className="text-sm mt-0.5 break-words">{message}</p>
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        {onRetry && (
          <button
            onClick={onRetry}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition ${buttonClasses}`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            onClick={onDismiss}
            className={`p-1 rounded transition ${buttonClasses}`}
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
