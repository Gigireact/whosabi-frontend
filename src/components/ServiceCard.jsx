import { formatNaira } from '../utils/helpers';

export const ServiceCardSkeleton = () => (
  <div className="card relative h-44 overflow-hidden p-5">
    <div className="h-4 w-1/3 rounded bg-adire-50" /><div className="mt-4 h-5 w-3/4 rounded bg-adire-50" /><div className="mt-3 h-4 w-1/2 rounded bg-adire-50" />
    <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_infinite] bg-gradient-to-r from-transparent via-white/70 to-transparent" />
  </div>
);

export default function ServiceCard({ service: s }) {
  const title = s.title || s.name || 'Untitled service';
  const price = formatNaira(s.price ?? s.startingPrice);
  const place = [s.city, s.state].filter(Boolean).join(', ');
  const provider = s.provider?.businessName || s.providerName || s.provider?.name;
  return (
    <article className="card group p-5 transition hover:-translate-y-1">
      {s.category && <span className="rounded-full bg-adire-50 px-3 py-1 text-xs font-semibold text-adire-700">{s.category}</span>}
      <h3 className="mt-3 text-lg font-bold leading-snug group-hover:text-adire-700">{title}</h3>
      {s.description && <p className="mt-1.5 line-clamp-2 text-sm text-ink/60">{s.description}</p>}
      <div className="mt-4 flex items-end justify-between text-sm">
        <div className="text-ink/60">{provider && <p className="font-medium text-ink">{provider}</p>}{place && <p>{place}</p>}</div>
        {price && <p className="font-display text-base font-bold text-adire-700">{price}</p>}
      </div>
    </article>
  );
}
