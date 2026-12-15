export default function FormCard({
  title,
  subtitle,
  badge,
  icon: Icon,
  children,
  footer,
  className = '',
}) {
  return (
    <div
      className={`w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xl shadow-slate-900/5 ${className}`}
    >
      <div className="mb-6 space-y-2">
        {(badge || Icon) && (
          <div className="flex items-center gap-2.5">
            {Icon && (
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            )}
            {badge && (
              <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                {badge}
              </span>
            )}
          </div>
        )}

        {title && (
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>
        )}

        {subtitle && (
          <p className="text-sm leading-relaxed text-slate-600">
            {subtitle}
          </p>
        )}
      </div>

      {children}

      {footer && (
        <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
          {footer}
        </div>
      )}
    </div>
  );
}
