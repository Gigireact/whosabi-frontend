export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="mx-auto flex max-w-md px-4 py-14">
      <div className="card w-full animate-rise p-7">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink/60">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
