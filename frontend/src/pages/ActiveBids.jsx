import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, ArrowRight, Search, Trash2 } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

export default function ActiveBids() {
  const navigate = useNavigate();
  const [workspaces, setWorkspaces] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/workspaces/dashboard')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load bids');
        return res.json();
      })
      .then(data => setWorkspaces(Array.isArray(data?.workspaces) ? data.workspaces : []))
      .catch(() => setWorkspaces([]))
      .finally(() => setIsLoading(false));
  }, []);

  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (e, ws) => {
    e.stopPropagation(); // row click navigates — keep delete separate
    if (!window.confirm(`Delete bid "${ws.name}" and all its data? This cannot be undone.`)) return;
    setDeletingId(ws.id);
    try {
      const res = await fetch(`/api/workspaces/${ws.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Delete failed (${res.status})`);
      setWorkspaces(prev => prev.filter(w => w.id !== ws.id));
    } catch (err) {
      console.error('Delete failed:', err);
      window.alert(`Could not delete "${ws.name}": ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return workspaces;
    return workspaces.filter(ws =>
      [ws.name, ws.sector, ws.status, ws.decision].some(v => String(v || '').toLowerCase().includes(q))
    );
  }, [workspaces, search]);

  if (isLoading) {
    return <div className="h-full flex items-center justify-center text-brand-muted text-sm font-semibold">Loading bids…</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto animate-page-mount space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-brand-heading tracking-tight">Active Bids</h1>
          <p className="text-brand-muted text-sm mt-1">Every RFP workspace and where it sits in the pipeline.</p>
        </div>
        <div className="relative shrink-0">
          <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bids…"
            className="bg-brand-surface border border-brand-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-brand-body focus:outline-none focus:border-brand-primary w-full md:w-[280px] shadow-sm transition-all focus:ring-1 focus:ring-brand-primary"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-brand-surface rounded-2xl border border-brand-border border-dashed text-center">
          <div className="w-14 h-14 rounded-full bg-brand-primary/5 flex items-center justify-center text-brand-primary border border-brand-primary/10 mb-4">
            <FileText className="w-7 h-7" />
          </div>
          <p className="text-brand-muted text-sm font-semibold">{search ? 'No bids match your search criteria.' : 'No active bids yet. Head to the Dashboard to analyze an RFP.'}</p>
        </div>
      ) : (
        <div className="bg-brand-surface rounded-2xl border border-brand-border/60 overflow-hidden shadow-premium">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-brand-elevated/40 border-b border-brand-border/60">
                <tr>
                  {['Bid Name', 'Sector', 'Pipeline Status', 'Compliance Rate', 'Win Score', 'Verdict', ''].map(col => (
                    <th key={col} className="text-left px-6 py-4 text-xs font-bold uppercase tracking-wider text-brand-muted whitespace-nowrap">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/40">
                {filtered.map(ws => (
                  <tr
                    key={ws.id}
                    onClick={() => navigate(`/workspace/${ws.id}`)}
                    className="hover:bg-brand-elevated/20 transition-all duration-150 cursor-pointer group"
                  >
                    <td className="px-6 py-4.5 font-bold text-brand-heading group-hover:text-brand-primary transition-colors tracking-tight">{ws.name}</td>
                    <td className="px-6 py-4.5 text-brand-muted whitespace-nowrap font-medium">{ws.sector || '—'}</td>
                    <td className="px-6 py-4.5 whitespace-nowrap"><StatusBadge status={String(ws.status || 'created').replace(/_/g, ' ')} /></td>
                    <td className="px-6 py-4.5 w-[220px]">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-brand-elevated rounded-full overflow-hidden border border-brand-border/20">
                          <div className="h-full bg-brand-success rounded-full" style={{ width: `${ws.compliance_pct ?? 0}%` }}></div>
                        </div>
                        <span className="font-bold text-xs text-brand-heading w-10 text-right">{ws.compliance_pct ?? 0}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5 font-mono font-bold text-brand-heading text-base">
                      {ws.score_pct != null ? `${Math.round(ws.score_pct)}%` : '—'}
                    </td>
                    <td className="px-6 py-4.5 whitespace-nowrap"><StatusBadge status={ws.decision || 'PENDING'} type="decision" /></td>
                    <td className="px-6 py-4.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={(e) => handleDelete(e, ws)}
                          disabled={deletingId === ws.id}
                          title="Delete this bid"
                          className="w-8 h-8 rounded-lg text-brand-muted opacity-0 group-hover:opacity-100 hover:text-brand-danger hover:bg-brand-danger/10 transition-all flex items-center justify-center border border-transparent hover:border-brand-danger/10 disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <ArrowRight className="w-4 h-4 text-brand-muted opacity-0 group-hover:opacity-100 group-hover:text-brand-primary transition-all translate-x-1 group-hover:translate-x-0" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
