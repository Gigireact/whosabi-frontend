export const Spinner = ({ className = 'h-5 w-5' }) => (
  <span className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} role="status" aria-label="Loading" />
);

export const Field = ({ label, error, ...props }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-medium">{label}</span>
    <input className={`input ${error ? 'border-red-400' : ''}`} {...props} />
    {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
  </label>
);

export const Alert = ({ children, tone = 'error' }) =>
  children ? (
    <div role="alert" className={`animate-fade rounded-xl px-4 py-3 text-sm ${tone === 'error' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'}`}>{children}</div>
  ) : null;

export const SubmitButton = ({ loading, children }) => (
  <button type="submit" disabled={loading} className="btn btn-primary w-full">
    {loading && <Spinner className="h-4 w-4" />} {children}
  </button>
);

export const Empty = ({ title, hint, action }) => (
  <div className="card mx-auto max-w-md p-8 text-center">
    <h3 className="text-lg font-bold">{title}</h3>
    {hint && <p className="mt-2 text-sm text-ink/60">{hint}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);
