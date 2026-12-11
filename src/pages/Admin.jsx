import { useCallback, useEffect, useState } from 'react';
import api, { errorMessage } from '../services/api';
import ActionDialog from '../components/ActionDialog';
import { ServiceCardSkeleton } from '../components/ServiceCard';
import { Alert, Empty } from '../components/ui';
import { formatNaira } from '../utils/helpers';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'providers', label: 'Provider verifications' },
  { id: 'identity', label: 'Identity verifications' },
  { id: 'disputes', label: 'Disputes' },
  { id: 'users', label: 'Users' },
  { id: 'reports', label: 'Reports' },
];

const pick = (res, key) => res.data?.data?.[key] ?? res.data?.[key] ?? [];
const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A');
const words = (v) => String(v || '').replaceAll('_', ' ');

const STATUS = {
  pending: 'bg-marigold-500/20 text-amber-800',
  approved: 'bg-emerald-100 text-emerald-800',
  resolved: 'bg-emerald-100 text-emerald-800',
  active: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-700',
  disputed: 'bg-red-100 text-red-700',
  under_review: 'bg-adire-50 text-adire-700',
};
const Status = ({ value }) => {
  const s = String(value || 'unknown').toLowerCase();
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS[s] || 'bg-ink/5 text-ink/60'}`}>{words(s)}</span>;
};

const Heading = ({ title, description }) => (
  <div className="mb-5"><h2 className="text-xl font-bold">{title}</h2><p className="mt-1 text-sm text-ink/60">{description}</p></div>
);
const Meta = ({ label, children }) => <p><span className="text-ink/45">{label}: </span>{children}</p>;

const OUTCOMES = [['client_favor', 'In the client’s favour'], ['provider_favor', 'In the provider’s favour'], ['mutual_agreement', 'Mutual agreement']].map(([value, label]) => ({ value, label }));
const REPORT_STATUSES = [['under_review', 'Under review'], ['resolved', 'Resolved'], ['dismissed', 'Dismissed']].map(([value, label]) => ({ value, label }));
const REASON = (label) => [{ name: 'reason', label, type: 'textarea', required: true }];

export default function Admin() {
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dialog, setDialog] = useState(null);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [pagination, setPagination] = useState(null);
  const [data, setData] = useState({ providers: [], identity: [], disputes: [], users: [], reports: [] });

  const put = (key, value) => setData((d) => ({ ...d, [key]: value }));
  const notify = (msg) => { setSuccess(msg); setError(''); setTimeout(() => setSuccess(''), 3500); };

  const load = useCallback(async (section) => {
    setLoading(true); setError('');
    try {
      if (section === 'overview') {
        const [p, i, d] = await Promise.allSettled([
          api.get('/admin/verifications/pending'), api.get('/admin/identity-verifications/pending'), api.get('/admin/disputes'),
        ]);
        if (p.status === 'fulfilled') put('providers', pick(p.value, 'providers'));
        if (i.status === 'fulfilled') put('identity', pick(i.value, 'verifications'));
        if (d.status === 'fulfilled') put('disputes', pick(d.value, 'disputes'));
        if ([p, i, d].some((r) => r.status === 'rejected')) setError('Some queues could not be loaded. Refresh to try again.');
      } else if (section === 'providers') put('providers', pick(await api.get('/admin/verifications/pending'), 'providers'));
      else if (section === 'identity') put('identity', pick(await api.get('/admin/identity-verifications/pending'), 'verifications'));
      else if (section === 'disputes') put('disputes', pick(await api.get('/admin/disputes'), 'disputes'));
      else if (section === 'users') {
        const res = await api.get('/admin/users', { params: { search: query, page: 1, limit: 50 } });
        put('users', pick(res, 'users'));
        setPagination(res.data?.data?.pagination ?? res.data?.pagination ?? null);
      } else if (section === 'reports') put('reports', pick(await api.get('/admin/reports'), 'reports'));
    } catch (err) { setError(errorMessage(err)); } finally { setLoading(false); }
  }, [query]);

  useEffect(() => { load(tab); }, [tab, load]);

  /** Opens a dialog; on success the section reloads and a toast shows. */
  const ask = (config, run, doneMessage) =>
    setDialog({ ...config, onSubmit: async (values) => { await run(values); notify(doneMessage); load(tab); } });

  const approveProvider = (id) => ask({ title: 'Approve provider', body: 'This profile will become visible to clients.', confirmLabel: 'Approve' }, () => api.patch(`/admin/verifications/${id}/approve`), 'Provider profile approved.');
  const rejectProvider = (id) => ask({ title: 'Reject provider', body: 'The provider will see this reason.', fields: REASON('Reason for rejection'), confirmLabel: 'Reject', danger: true }, ({ reason }) => api.patch(`/admin/verifications/${id}/reject`, { reason }), 'Provider profile rejected.');
  const approveIdentity = (id) => ask({ title: 'Approve identity', body: 'Confirm the document is genuine and matches the provider.', confirmLabel: 'Approve' }, () => api.patch(`/admin/identity-verifications/${id}/approve`), 'Identity verification approved.');
  const rejectIdentity = (id) => ask({ title: 'Reject identity document', fields: REASON('Reason for rejection'), confirmLabel: 'Reject', danger: true }, ({ reason }) => api.patch(`/admin/identity-verifications/${id}/reject`, { reason }), 'Identity verification rejected.');
  const resolveDispute = (id) => ask(
    { title: 'Resolve dispute', fields: [{ name: 'disputeOutcome', label: 'Outcome', type: 'select', options: OUTCOMES, required: true }, { name: 'adminNotes', label: 'Resolution notes', type: 'textarea', required: true }], confirmLabel: 'Resolve dispute' },
    (v) => api.patch(`/admin/disputes/${id}/resolve`, v), 'Dispute resolved.');
  const updateReport = (id) => ask(
    { title: 'Update report', fields: [{ name: 'status', label: 'Status', type: 'select', options: REPORT_STATUSES, required: true }, { name: 'adminNotes', label: 'Admin notes', type: 'textarea' }], confirmLabel: 'Save status' },
    (v) => api.patch(`/admin/reports/${id}/status`, v), 'Report status updated.');
  const updateUser = (id, action) => ask(
    { title: action === 'deactivate' ? 'Deactivate account' : 'Reactivate account', body: action === 'deactivate' ? 'The user will lose access until reactivated.' : 'The user will regain access.', confirmLabel: action === 'deactivate' ? 'Deactivate' : 'Reactivate', danger: action === 'deactivate' },
    () => api.patch(`/admin/users/${id}/${action}`), `User ${action}d.`);

  const viewDocument = async (id) => {
    try {
      const res = await api.get(`/admin/identity-verifications/${id}/document`);
      const url = res.data?.data?.documentUrl ?? res.data?.documentUrl;
      if (!url) throw new Error('Document URL was not returned.');
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) { setSuccess(''); setError(err.response ? errorMessage(err) : err.message); }
  };

  const queues = [['providers', 'Provider verifications', data.providers.length, 'Profiles awaiting review'], ['identity', 'Identity verifications', data.identity.length, 'Documents awaiting review'], ['disputes', 'Open disputes', data.disputes.length, 'Bookings needing a decision']];

  const overview = (
    <>
      <Heading title="Review queues" description="What needs an admin right now." />
      <div className="grid gap-4 sm:grid-cols-3">
        {queues.map(([id, title, n, hint]) => (
          <button key={id} onClick={() => setTab(id)} className="card p-5 text-left transition hover:-translate-y-1">
            <p className="text-sm text-ink/60">{title}</p>
            <p className="mt-2 font-display text-4xl font-extrabold text-adire-700">{n}</p>
            <p className="mt-1 text-xs text-ink/50">{hint}</p>
          </button>
        ))}
      </div>
    </>
  );

  const providers = (
    <section>
      <Heading title="Provider verifications" description="Review provider profiles waiting for approval." />
      {!data.providers.length ? <Empty title="No pending provider verifications" hint="New submissions will appear here." /> : (
        <div className="grid gap-4">
          {data.providers.map((p) => (
            <article key={p._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">{p.businessName}</h3>
                  <p className="text-sm text-ink/60">{p.user?.firstName} {p.user?.lastName} · {p.user?.email}</p>
                </div>
                <Status value={p.verificationStatus} />
              </div>
              <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <Meta label="Category"><span className="capitalize">{words(p.providerCategory)}</span></Meta>
                <Meta label="Experience">{p.experience ?? 0} years</Meta>
                <Meta label="Location">{[p.location?.city, p.location?.state].filter(Boolean).join(', ') || 'N/A'}</Meta>
                <Meta label="Submitted">{formatDate(p.updatedAt)}</Meta>
              </div>
              {p.bio && <p className="mt-3 max-w-prose text-sm text-ink/75">{p.bio}</p>}
              {!!p.skills?.length && <div className="mt-3 flex flex-wrap gap-2">{p.skills.map((s) => <span key={s} className="rounded-full bg-adire-50 px-3 py-1 text-xs font-medium text-adire-700">{s}</span>)}</div>}
              <div className="mt-5 flex gap-2 border-t border-adire-100 pt-4">
                <button onClick={() => approveProvider(p._id)} className="btn btn-sm btn-ok">Approve</button>
                <button onClick={() => rejectProvider(p._id)} className="btn btn-sm btn-danger">Reject</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  const identity = (
    <section>
      <Heading title="Identity verifications" description="Review identity documents submitted by providers." />
      {!data.identity.length ? <Empty title="No pending identity verifications" hint="Submitted documents will appear here." /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-adire-50 text-ink/60"><tr>{['Provider', 'Document', 'Submitted', 'Status', 'Actions'].map((h) => <th key={h} className="px-5 py-3.5 font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-adire-100">
              {data.identity.map((i) => (
                <tr key={i._id} className="transition hover:bg-paper">
                  <td className="px-5 py-4"><p className="font-semibold">{i.provider?.businessName}</p><p className="text-xs text-ink/50">{i.provider?.user?.email}</p></td>
                  <td className="px-5 py-4 capitalize">{words(i.documentType)}</td>
                  <td className="px-5 py-4">{formatDate(i.createdAt)}</td>
                  <td className="px-5 py-4"><Status value={i.status} /></td>
                  <td className="px-5 py-4"><div className="flex flex-wrap gap-2">
                    <button onClick={() => viewDocument(i._id)} className="btn btn-sm btn-ghost border border-adire-100">View document</button>
                    <button onClick={() => approveIdentity(i._id)} className="btn btn-sm btn-ok">Approve</button>
                    <button onClick={() => rejectIdentity(i._id)} className="btn btn-sm btn-danger">Reject</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );

  const disputes = (
    <section>
      <Heading title="Booking disputes" description="Investigate disputes and record a resolution." />
      {!data.disputes.length ? <Empty title="No disputed bookings" hint="Disputes raised by clients or providers will appear here." /> : (
        <div className="grid gap-4">
          {data.disputes.map((d) => (
            <article key={d._id} className="card p-5">
              <div className="flex flex-wrap justify-between gap-3">
                <div><h3 className="text-lg font-bold">{d.serviceSnapshot?.title || d.service?.title || 'Service booking'}</h3><p className="mt-1 text-xs text-ink/45">Booking ID: {d._id}</p></div>
                <Status value={d.disputeStatus || d.status} />
              </div>
              <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <Meta label="Client">{d.client?.firstName} {d.client?.lastName}</Meta>
                <Meta label="Provider">{d.provider?.businessName}</Meta>
                <Meta label="Booking date">{formatDate(d.bookingDate)}</Meta>
                <Meta label="Agreed price">{formatNaira(Number(d.agreedPrice)) || 'Not specified'}</Meta>
              </div>
              <div className="mt-4 rounded-xl bg-paper p-4">
                <p className="text-sm font-semibold">Dispute reason</p>
                <p className="mt-1 text-sm text-ink/75">{d.disputeReason || 'No reason provided.'}</p>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-ink/45">Raised {formatDate(d.disputedAt)}</p>
                {d.disputeStatus !== 'resolved' && <button onClick={() => resolveDispute(d._id)} className="btn btn-sm btn-primary">Resolve dispute</button>}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  const users = (
    <section>
      <Heading title="User management" description="Search accounts and manage access." />
      <form onSubmit={(e) => { e.preventDefault(); setQuery(search.trim()); }} className="mb-5 flex gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email" aria-label="Search users" className="input flex-1" />
        <button className="btn btn-primary">Search</button>
        {query && <button type="button" className="btn btn-ghost" onClick={() => { setSearch(''); setQuery(''); }}>Clear</button>}
      </form>
      {!data.users.length ? <Empty title="No users found" hint="Try a different name or email." /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-adire-50 text-ink/60"><tr>{['User', 'Email', 'Role', 'Status', 'Action'].map((h) => <th key={h} className="px-5 py-3.5 font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-adire-100">
              {data.users.map((u) => {
                const active = u.isActive !== false && u.isDeactivated !== true;
                return (
                  <tr key={u._id} className="transition hover:bg-paper">
                    <td className="px-5 py-4 font-semibold">{u.firstName} {u.lastName}</td>
                    <td className="px-5 py-4 text-ink/60">{u.email}</td>
                    <td className="px-5 py-4 capitalize">{u.role}</td>
                    <td className="px-5 py-4"><Status value={active ? 'active' : 'inactive'} /></td>
                    <td className="px-5 py-4">{u.role !== 'admin' && <button onClick={() => updateUser(u._id, active ? 'deactivate' : 'reactivate')} className={`btn btn-sm ${active ? 'btn-danger' : 'btn-ok'}`}>{active ? 'Deactivate' : 'Reactivate'}</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {pagination && <p className="border-t border-adire-100 px-5 py-3 text-xs text-ink/50">Page {pagination.currentPage || pagination.page || 1}{pagination.totalPages ? ` of ${pagination.totalPages}` : ''}</p>}
        </div>
      )}
    </section>
  );

  const reports = (
    <section>
      <Heading title="Reports" description="Review reports submitted by users." />
      {!data.reports.length ? <Empty title="No reports" hint="User reports will appear here." /> : (
        <div className="grid gap-4">
          {data.reports.map((r) => (
            <article key={r._id} className="card p-5">
              <div className="flex flex-wrap justify-between gap-3"><h3 className="text-lg font-bold">{r.subject || r.title || 'User report'}</h3><Status value={r.status} /></div>
              <p className="mt-3 max-w-prose text-sm text-ink/75">{r.description || r.message || 'No description provided.'}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-ink/45">Submitted {formatDate(r.createdAt)}</p>
                <button onClick={() => updateReport(r._id)} className="btn btn-sm btn-primary">Update status</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  const views = { overview, providers, identity, disputes, users, reports };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">Admin</h1>
          <p className="mt-1 text-ink/60">Verify providers, settle disputes and manage accounts.</p>
        </div>
        <button onClick={() => load(tab)} disabled={loading} className="btn btn-ghost border border-adire-100">Refresh</button>
      </div>

      <div className="mt-8 gap-8 lg:flex">
        <nav aria-label="Admin sections" className="mb-6 flex gap-2 overflow-x-auto pb-1 lg:mb-0 lg:w-56 lg:shrink-0 lg:flex-col">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => { setTab(t.id); setSuccess(''); }} aria-current={tab === t.id ? 'page' : undefined}
              className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-left text-sm font-medium transition ${tab === t.id ? 'bg-adire-700 text-white' : 'text-ink/70 hover:bg-adire-50 hover:text-adire-700'}`}>{t.label}</button>
          ))}
        </nav>

        <div className="min-w-0 flex-1 space-y-4">
          <Alert tone="ok">{success}</Alert>
          <Alert>{error}</Alert>
          {loading ? (
            <div className="grid gap-4">{[0, 1, 2].map((i) => <ServiceCardSkeleton key={i} />)}</div>
          ) : (
            <div key={tab} className="animate-fade">{views[tab]}</div>
          )}
        </div>
      </div>

      {dialog && <ActionDialog {...dialog} onClose={() => setDialog(null)} />}
    </div>
  );
}