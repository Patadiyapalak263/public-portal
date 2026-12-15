import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

const ALERT_STYLES = {
  error: {
    container: 'border-rose-200 bg-rose-50 text-rose-900',
    icon: AlertCircle,
    iconColor: 'text-rose-600',
  },
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  warning: {
    container: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  info: {
    container: 'border-indigo-200 bg-indigo-50 text-indigo-950',
    icon: Info,
    iconColor: 'text-indigo-600',
  },
};

export default function Alert({
  variant = 'info',
  title = '',
  message = '',
  children,
  onClose,
  className = '',
}) {
  if (!message && !children && !title) {
    return null;
  }

  const style = ALERT_STYLES[variant] || ALERT_STYLES.info;
  const Icon = style.icon;

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${style.container} ${className}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} aria-hidden="true" />
      <div className="flex-1 space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        {message && <p className="leading-relaxed">{message}</p>}
        {children}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss alert"
          className="rounded-lg p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100 cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
