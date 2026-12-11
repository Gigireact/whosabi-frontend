import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ServiceCard, { ServiceCardSkeleton } from '../components/ServiceCard';
import { Empty } from '../components/ui';
import useAsync from '../hooks/useAsync';
import { serviceCatalog } from '../services';
import { CATEGORIES, toList } from '../utils/helpers';

const STEPS = [
  ['Search', 'Tell us what you need and where you are. Filter by category, state and city.'],
  ['Compare', 'Open provider profiles and see what each person offers and charges.'],
  ['Book', 'Pick your provider and agree the job, then track it from your dashboard.'],
];

export default function Home() {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const { data, loading, error } = useAsync(() => serviceCatalog.list({ limit: 6 }), []);
  const featured = toList(data);

  return (
    <>
      <section className="bg-adire-900 text-white">
        <div className="mx-auto max-w-6xl px-4 pb-20 pt-16 md:pt-24">
          <h1 className="max-w-3xl animate-rise text-4xl font-extrabold leading-[1.05] sm:text-6xl">Who sabi sew, fix, design or build it? Find them here.</h1>
          <p className="mt-5 max-w-xl animate-rise text-lg text-white/75 [animation-delay:120ms]">Tailors, fashion designers, artisans and digital freelancers across Nigeria, all in one place.</p>
          <form
            onSubmit={(e) => { e.preventDefault(); navigate(`/services?search=${encodeURIComponent(q.trim())}`); }}
            className="mt-8 flex max-w-2xl animate-rise flex-col gap-2 rounded-2xl bg-white p-2 shadow-lift [animation-delay:240ms] sm:flex-row"
          >
            <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search services" placeholder="Try “aso ebi tailor” or “logo designer”" className="flex-1 rounded-xl px-4 py-3 text-ink placeholder:text-ink/40 focus:outline-none" />
            <button className="btn btn-accent py-3">Search</button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl font-bold sm:text-3xl">Browse by trade</h2>
        <div className="mt-6 flex flex-wrap gap-3">
          {CATEGORIES.map((c) => (
            <Link key={c} to={`/services?category=${encodeURIComponent(c)}`} className="rounded-full border border-adire-100 bg-white px-5 py-2.5 text-sm font-medium transition hover:border-adire-600 hover:bg-adire-50">{c}</Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold sm:text-3xl">Latest services</h2>
          <Link to="/services" className="btn btn-ghost">See all</Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading && Array.from({ length: 3 }, (_, i) => <ServiceCardSkeleton key={i} />)}
          {featured.map((s, i) => <ServiceCard key={s.id || s._id || i} service={s} />)}
        </div>
        {error && <p className="mt-6 text-sm text-red-600">{error}</p>}
        {!loading && !error && !featured.length && <Empty title="No services listed yet" hint="Providers are still setting up. Check back soon." />}
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-2xl font-bold sm:text-3xl">How WhoSabi works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-2xl bg-paper p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-marigold-500 font-display font-bold">{i + 1}</span>
                <h3 className="mt-4 text-lg font-bold">{t}</h3><p className="mt-1 text-sm text-ink/65">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap items-center gap-4 rounded-2xl bg-adire-50 p-6">
            <p className="flex-1 font-medium">Do you offer a skill? Create a provider profile and get found.</p>
            <Link to="/register" className="btn btn-primary">Become a provider</Link>
          </div>
        </div>
      </section>
    </>
  );
}
