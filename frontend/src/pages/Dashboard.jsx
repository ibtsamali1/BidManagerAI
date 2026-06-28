import { useState, useEffect } from 'react';
import { UploadCloud, ArrowRight, Activity, CheckCircle, FileText, Download, Timer, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import UploadModal from './UploadModal';

export default function Dashboard() {
  const navigate = useNavigate();
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);
  const [workspaces, setWorkspaces] = useState([]);
  const [stats, setStats] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  // Pipeline stages grouped for the filter buttons
  const STATUS_GROUPS = {
    'Pending'     : ['uploaded', 'created'],
    'In Progress' : ['parsed', 'matched', 'drafting', 'drafted', 'scored'],
    'Done'        : ['exported'],
  };

  const groupOf = (ws) => {
    const s = String(ws.status || '').toLowerCase();
    for (const [group, statuses] of Object.entries(STATUS_GROUPS)) {
      if (statuses.includes(s)) return group;
    }
    return 'Pending';
  };

  const filteredWorkspaces = statusFilter === 'All'
    ? workspaces
    : workspaces.filter((ws) => groupOf(ws) === statusFilter);

  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (e, ws) => {
    e.stopPropagation(); // don't navigate into the workspace
    if (!window.confirm(`Delete bid "${ws.name}" and all its data? This cannot be undone.`)) return;
    setDeletingId(ws.id);
    try {
      const res = await fetch(`/api/workspaces/${ws.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Delete failed (${res.status})`);
      setWorkspaces(prev => prev.filter(w => w.id !== ws.id));
      setStats(prev => prev.map(s =>
        s.label === 'Total Bids' ? { ...s, value: String(Math.max(0, Number(s.value) - 1)) } : s
      ));
    } catch (err) {
      console.error('Delete failed:', err);
      window.alert(`Could not delete "${ws.name}": ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const res = await fetch('/api/workspaces/dashboard');
        if (!res.ok) throw new Error('API failed');

        const data = await res.json();
        const list = Array.isArray(data?.workspaces) ? data.workspaces : [];

        const enrichedWorkspaces = list.map((ws) => ({
          id: ws.id,
          name: ws.name,
          type: ws.sector || 'IT Services',
          status: ws.status ? ws.status.charAt(0).toUpperCase() + ws.status.slice(1) : 'Created',
          compliance: ws.compliance_pct ?? 0,
          score: Math.round(ws.score_pct ?? 0),
          decision: ws.decision || 'PENDING',
          reductionPercent: ws.reduction_percent ?? null,
        }));

        if (cancelled) return;

        setWorkspaces(enrichedWorkspaces);

        const totalBids = enrichedWorkspaces.length;
        const goDecisions = enrichedWorkspaces.filter((ws) => ws.decision === 'GO').length;
        const avgWinScore = totalBids
          ? Math.round(enrichedWorkspaces.reduce((sum, ws) => sum + (Number(ws.score) || 0), 0) / totalBids)
          : 0;
        const proposalsExported = enrichedWorkspaces.filter((ws) => String(ws.status || '').toLowerCase() === 'exported').length;

        const timedWorkspaces = enrichedWorkspaces.filter((ws) => ws.reductionPercent != null);
        const avgTimeSaved = timedWorkspaces.length
          ? Math.round(timedWorkspaces.reduce((sum, ws) => sum + ws.reductionPercent, 0) / timedWorkspaces.length)
          : null;

        setStats([
          { label: 'Total Bids', value: String(totalBids), icon: FileText },
          { label: 'GO Decisions', value: String(goDecisions), icon: CheckCircle },
          { label: 'Avg Win Score', value: `${avgWinScore}%`, icon: Activity },
          { label: 'Proposals Exported', value: String(proposalsExported), icon: Download },
          { label: 'Avg Time Saved', value: avgTimeSaved != null ? `${avgTimeSaved}% vs manual` : '—', icon: Timer },
        ]);
      } catch (err) {
        console.error('Failed to fetch workspaces:', err);
        if (!cancelled) {
          setWorkspaces([]);
          setStats([
            { label: 'Total Bids', value: '0', icon: FileText },
            { label: 'GO Decisions', value: '0', icon: CheckCircle },
            { label: 'Avg Win Score', value: '0%', icon: Activity },
            { label: 'Proposals Exported', value: '0', icon: Download },
            { label: 'Avg Time Saved', value: '—', icon: Timer },
          ]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto animate-page-mount space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-brand-heading tracking-tight">Active Bids</h1>
          <p className="text-brand-muted text-sm mt-1">Manage and track your RFP analysis pipeline.</p>
        </div>
        <button 
          onClick={() => setUploadModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary/95 text-white px-5 py-3 rounded-xl font-semibold transition-all hover:scale-[0.98] active:scale-[0.96] shadow-premium self-start sm:self-center"
        >
          <UploadCloud className="w-4 h-4" />
          Analyze New RFP
        </button>
      </div>

      {/* Loading skeleton */}
      {isLoading && (
        <div className="space-y-10">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-brand-surface rounded-2xl p-6 border border-brand-border/60 shadow-premium">
                <div className="h-4 w-20 rounded skeleton-shimmer mb-4"></div>
                <div className="h-8 w-12 rounded skeleton-shimmer"></div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-9 w-24 rounded-full skeleton-shimmer"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-brand-surface rounded-2xl p-6 border border-brand-border/60 shadow-premium">
                <div className="h-6 w-48 rounded skeleton-shimmer mb-3"></div>
                <div className="h-4 w-32 rounded skeleton-shimmer mb-8"></div>
                <div className="h-2 w-full rounded skeleton-shimmer mb-3"></div>
                <div className="flex justify-between items-center">
                  <div className="h-6 w-20 rounded skeleton-shimmer"></div>
                  <div className="h-6 w-16 rounded-full skeleton-shimmer"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!isLoading && (
        <div className="space-y-10">
          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-6">
            {stats.map((stat, i) => (
              <div key={i} className="bg-brand-surface rounded-2xl p-6 border border-brand-border/60 shadow-premium flex flex-col justify-between min-h-[110px]">
                <div className="flex items-center justify-between text-brand-muted">
                  <span className="text-xs font-bold uppercase tracking-wider">{stat.label}</span>
                  <div className="w-7 h-7 rounded-lg bg-brand-primary/5 border border-brand-primary/10 flex items-center justify-center text-brand-primary">
                    <stat.icon className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-brand-heading tracking-tight mt-3">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          {/* Filters and List */}
          <div className="space-y-6">
            {/* Status filter */}
            <div className="flex flex-wrap items-center gap-2 border-b border-brand-border/60 pb-4">
              {['All', 'Pending', 'In Progress', 'Done'].map((group) => {
                const count = group === 'All'
                  ? workspaces.length
                  : workspaces.filter((ws) => groupOf(ws) === group).length;
                return (
                  <button
                    key={group}
                    onClick={() => setStatusFilter(group)}
                    className={`text-xs font-semibold px-4 py-2.5 rounded-full transition-all flex items-center gap-2 border hover:scale-[0.98] ${
                      statusFilter === group
                        ? 'bg-brand-primary text-white border-brand-primary shadow-premium'
                        : 'bg-brand-surface text-brand-muted border-brand-border hover:text-brand-heading hover:bg-brand-elevated'
                    }`}
                  >
                    {group}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      statusFilter === group ? 'bg-white/20 text-white' : 'bg-brand-elevated text-brand-muted'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bid Cards Grid */}
            {workspaces.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-brand-surface rounded-2xl border border-brand-border border-dashed text-center">
                <div className="w-16 h-16 rounded-full bg-brand-primary/5 flex items-center justify-center text-brand-primary border border-brand-primary/10 mb-4">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-brand-heading mb-1">No bids analyzed yet</h3>
                <p className="text-brand-muted text-sm max-w-xs mb-6">Upload and process your first RFP document to build your AI bidding proposal workspace.</p>
                <button 
                  onClick={() => setUploadModalOpen(true)}
                  className="bg-brand-primary hover:bg-brand-primary/95 text-white px-5 py-2.5 rounded-xl font-semibold transition-all hover:scale-[0.98] active:scale-[0.96] shadow-premium"
                >
                  Analyze New RFP
                </button>
              </div>
            ) : filteredWorkspaces.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 bg-brand-surface rounded-2xl border border-brand-border border-dashed text-center">
                <p className="text-brand-muted text-sm font-semibold">No bids found in “{statusFilter}” status.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredWorkspaces.map((ws) => (
                  <div 
                    key={ws.id} 
                    className="bg-brand-surface rounded-2xl p-6 border border-brand-border/60 hover:border-brand-primary/40 hover:shadow-premium-lg transition-all duration-200 group cursor-pointer relative flex flex-col justify-between min-h-[220px]"
                    onClick={() => navigate(`/workspace/${ws.id}`)}
                  >
                    <div className="flex justify-between items-start gap-4 mb-4">
                      <div className="space-y-2">
                        <h3 className="text-lg font-extrabold text-brand-heading line-clamp-1 group-hover:text-brand-primary transition-colors tracking-tight">{ws.name}</h3>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-bold tracking-wide uppercase text-brand-muted bg-brand-elevated px-2 py-1 rounded border border-brand-border">{ws.type}</span>
                          <StatusBadge status={ws.status} />
                        </div>
                      </div>
                      <button
                        onClick={(e) => handleDelete(e, ws)}
                        disabled={deletingId === ws.id}
                        title="Delete this bid"
                        className="w-8 h-8 rounded-lg text-brand-muted opacity-0 group-hover:opacity-100 hover:text-brand-danger hover:bg-brand-danger/10 transition-all flex items-center justify-center disabled:opacity-50 border border-transparent hover:border-brand-danger/10 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-brand-border/50">
                      <div className="flex items-center justify-between gap-6">
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between text-xs font-semibold mb-1.5">
                            <span className="text-brand-muted">Compliance</span>
                            <span className="font-bold text-brand-heading">{ws.compliance}%</span>
                          </div>
                          <div className="w-full h-2 bg-brand-elevated rounded-full overflow-hidden border border-brand-border/20">
                            <div className="h-full bg-brand-success rounded-full transition-all duration-500" style={{ width: `${ws.compliance}%` }}></div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <div className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Win Score</div>
                            <div className="text-lg font-extrabold text-brand-heading tracking-tight">{ws.score}%</div>
                          </div>
                          <StatusBadge status={ws.decision} type="decision" />
                        </div>
                      </div>

                      <div className="flex justify-end pt-1">
                        <span className="text-xs font-bold text-brand-primary flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-1 group-hover:translate-x-0">
                          Open Workspace <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {isUploadModalOpen && <UploadModal onClose={() => setUploadModalOpen(false)} />}
    </div>
  );
}
