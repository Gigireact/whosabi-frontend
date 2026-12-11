import { useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import ServiceCard, { ServiceCardSkeleton } from '../components/ServiceCard';
import { Empty } from '../components/ui';
import useAsync from '../hooks/useAsync';
import { serviceCatalog } from '../services';
import { CATEGORIES, toList } from '../utils/helpers';

const LIMIT = 9;
const KEYS = ['search', 'category', 'state', 'city', 'providerCategory'];

export default function Services() {
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState(() => Object.fromEntries(KEYS.map((k) => [k, params.get(k) || ''])));
  const page = Number(params.get('page')) || 1;
  const query = Object.fromEntries([...params.entries()].filter(([, v]) => v));

  useEffect(() => { setForm(Object.fromEntries(KEYS.map((k) => [k, params.get(k) || '']))); }, [params]);

  const { data, loading, error } = useAsync(() => serviceCatalog.list({ ...query, page, limit: LIMIT }), [params.toString()]);
  const items = toList(data);

  const apply = (e) => {
    e.preventDefault();
    setParams(Object.fromEntries(Object.entries(form).filter(([, v]) => v.trim())));
  };
  const go = (p) => { setParams({ ...query, page: p }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">Find a service</h1>
      <form onSubmit={apply} className="card mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input className="input lg:col-span-2" placeholder="What do you need?" aria-label="Search" value={form.search} onChange={set('search')} />
        <select className="input" aria-label="Category" value={form.category} onChange={set('category')}>
          <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input className="input" placeholder="State" aria-label="State" value={form.state} onChange={set('state')} />
        <input className="input" placeholder="City" aria-label="City" value={form.city} onChange={set('city')} />
        <input className="input" placeholder="Provider type" aria-label="Provider type" value={form.providerCategory} onChange={set('providerCategory')} />
        <div className="flex gap-2 sm:col-span-2 lg:col-span-6">
          <button className="btn btn-primary">Apply filters</button>
          {Object.keys(query).length > 0 && <button type="button" className="btn btn-ghost" onClick={() => setParams({})}>Clear</button>}
        </div>
      </form>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {loading && Array.from({ length: 6 }, (_, i) => <ServiceCardSkeleton key={i} />)}
        {!loading && items.map((s, i) => <ServiceCard key={s.id || s._id || i} service={s} />)}
      </div>
      {error && <p role="alert" className="mt-6 text-red-600">{error}</p>}
      {!loading && !error && !items.length && <div className="mt-8"><Empty title="Nothing matches yet" hint="Try a broader search or remove a filter." /></div>}

      {(page > 1 || items.length === LIMIT) && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button className="btn btn-ghost" disabled={page <= 1} onClick={() => go(page - 1)}>Previous</button>
          <span className="text-sm text-ink/60">Page {page}</span>
          <button className="btn btn-ghost" disabled={items.length < LIMIT} onClick={() => go(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
