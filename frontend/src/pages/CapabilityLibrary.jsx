import { useEffect, useMemo, useRef, useState } from 'react';
import { UploadCloud, Loader2, Library, Award, Building2, Search, Layers } from 'lucide-react';
import Toast from '../components/Toast';

export default function CapabilityLibrary() {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [source, setSource] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('All');
  const [expandedId, setExpandedId] = useState(null);
  const fileInputRef = useRef(null);

  const showToast = (msg, type) => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const applyPayload = (data) => {
    setRecords(data?.records || []);
    setStats(data?.stats || null);
    setSource(data?.source || '');
  };

  useEffect(() => {
    fetch('/api/capabilities')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load capability library');
        return res.json();
      })
      .then(applyPayload)
      .catch(() => showToast('Unable to load the capability library.', 'error'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleUpload = async (file) => {
    if (!file) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/capabilities/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || 'Upload failed');
      applyPayload(data);
      setDomainFilter('All');
      showToast(data.message || 'Library replaced — index rebuilt.', 'success');
    } catch (err) {
      showToast(String(err.message || err), 'error');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const domains = useMemo(
    () => Object.entries(stats?.domains || {}).sort((a, b) => b[1] - a[1]),
    [stats]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter(r => {
      if (domainFilter !== 'All' && r.domain !== domainFilter) return false;
      if (!q) return true;
      return [r.id, r.domain, r.project_title, r.summary, r.certification, r.client_type]
        .some(v => String(v || '').toLowerCase().includes(q));
    });
  }, [records, search, domainFilter]);

  if (isLoading) {
    return <div className="h-full flex items-center justify-center text-brand-muted text-sm font-semibold">Loading capability library…</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto animate-page-mount space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-brand-heading tracking-tight">Capability Library</h1>
          <p className="text-brand-muted text-sm mt-1">
            Past-project evidence used by RAG matching to judge every RFP requirement.
          </p>
        </div>
        <label className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all cursor-pointer border shadow-premium shrink-0 ${
          isUploading
            ? 'bg-brand-elevated text-brand-muted border-brand-border cursor-wait'
            : 'bg-brand-primary hover:bg-brand-primary/95 text-white border-brand-primary hover:scale-[0.98] active:scale-[0.96]'
        }`}>
          {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
          {isUploading ? 'Rebuilding index…' : 'Upload Library (JSON / CSV)'}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv"
            className="hidden"
            disabled={isUploading}
            onChange={(e) => handleUpload(e.target.files?.[0])}
          />
        </label>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Capabilities', value: String(stats?.total ?? 0), icon: Library },
          { label: 'Domains', value: String(Object.keys(stats?.domains || {}).length), icon: Layers },
          { label: 'Certified Projects', value: `${stats?.certified_pct ?? 0}%`, icon: Award },
          { label: 'Library Source', value: source === 'enriched' ? 'Enriched' : 'Raw', icon: Building2 },
        ].map((stat, i) => (
          <div key={i} className="bg-brand-surface rounded-2xl p-6 border border-brand-border/60 shadow-premium flex flex-col justify-between min-h-[110px]">
            <div className="flex items-center justify-between text-brand-muted">
              <span className="text-xs font-bold uppercase tracking-wider">{stat.label}</span>
              <div className="w-7 h-7 rounded-lg bg-brand-primary/5 border border-brand-primary/10 flex items-center justify-center text-brand-primary">
                <stat.icon className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-brand-heading tracking-tight mt-3">{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Search + domain filter */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative shrink-0 w-full md:w-auto">
            <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search capabilities…"
              className="bg-brand-surface border border-brand-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-brand-body focus:outline-none focus:border-brand-primary w-full md:w-[280px] shadow-sm transition-all focus:ring-1 focus:ring-brand-primary"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
            <button
              onClick={() => setDomainFilter('All')}
              className={`text-xs font-semibold px-4 py-2.5 rounded-full transition-all border shrink-0 hover:scale-[0.98] ${
                domainFilter === 'All'
                  ? 'bg-brand-primary text-white border-brand-primary shadow-premium'
                  : 'bg-brand-surface text-brand-muted border-brand-border hover:text-brand-heading hover:bg-brand-elevated'
              }`}
            >
              All ({records.length})
            </button>
            {domains.map(([domain, count]) => (
              <button
                key={domain}
                onClick={() => setDomainFilter(domain)}
                className={`text-xs font-semibold px-4 py-2.5 rounded-full transition-all border shrink-0 hover:scale-[0.98] ${
                  domainFilter === domain
                    ? 'bg-brand-primary text-white border-brand-primary shadow-premium'
                    : 'bg-brand-surface text-brand-muted border-brand-border hover:text-brand-heading hover:bg-brand-elevated'
                }`}
              >
                {domain} ({count})
              </button>
            ))}
          </div>
        </div>

        {/* Capability cards */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-brand-surface rounded-2xl border border-brand-border border-dashed text-center">
            <p className="text-brand-muted text-sm font-semibold">No capabilities match your search criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((cap) => {
              const isExpanded = expandedId === cap.id;
              return (
                <div
                  key={cap.id}
                  onClick={() => setExpandedId(isExpanded ? null : cap.id)}
                  className="bg-brand-surface rounded-2xl p-6 border border-brand-border/60 hover:border-brand-primary/40 hover:shadow-premium transition-all duration-200 cursor-pointer flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-[10px] font-bold text-brand-primary bg-brand-primary/5 border border-brand-primary/10 px-2 py-0.5 rounded shrink-0">{cap.id}</span>
                        <h3 className="text-sm font-bold text-brand-heading truncate tracking-tight">{cap.project_title || cap.domain}</h3>
                      </div>
                      {cap.certification && (
                        <span className="text-[9px] uppercase font-extrabold text-brand-success bg-brand-success/10 border border-brand-success/20 px-2 py-0.5 rounded-full shrink-0">
                          {cap.certification}
                        </span>
                      )}
                    </div>
                    <p className={`text-sm text-brand-body leading-relaxed ${isExpanded ? '' : 'line-clamp-3'}`}>
                      {cap.summary}
                    </p>
                  </div>
                  <div className="mt-4 pt-4 border-t border-brand-border/40 flex items-center gap-2 text-[10px] font-semibold text-brand-muted flex-wrap">
                    <span className="bg-brand-elevated border border-brand-border/60 px-2 py-0.5 rounded text-brand-muted">{cap.domain}</span>
                    {cap.year_completed && <span className="bg-brand-surface border border-brand-border/60 px-2 py-0.5 rounded">{cap.year_completed}</span>}
                    {cap.contract_value && <span className="font-mono bg-brand-surface border border-brand-border/60 px-2 py-0.5 rounded">{cap.contract_value}</span>}
                    {cap.duration_months && <span className="bg-brand-surface border border-brand-border/60 px-2 py-0.5 rounded">{cap.duration_months} mo</span>}
                    {cap.client_type && <span className="bg-brand-surface border border-brand-border/60 px-2 py-0.5 rounded">{cap.client_type}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <p className="text-[10px] font-semibold text-brand-muted max-w-3xl leading-normal uppercase tracking-wide bg-brand-elevated/40 border border-brand-border/60 p-4 rounded-xl">
        Upload accepts JSON (native schema) or CSV in the hackathon sample-sheet layout
        (Cap ID, Domain, Project Summary, Certification, Year Completed, Contract Value,
        Duration (months), Client Type). Replacing the library rebuilds the embedding index
        immediately; the previous library is backed up and restored automatically on failure.
      </p>

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
