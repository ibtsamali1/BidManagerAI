import { useEffect, useRef, useState } from 'react';
import { UploadCloud, Loader2, TrendingUp, Trophy, Activity, Database } from 'lucide-react';
import Toast from '../components/Toast';

export default function BidHistory() {
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState(null);
  const [model, setModel] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);

  const showToast = (msg, type) => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const applyPayload = (data) => {
    setRows(data?.rows || []);
    setStats(data?.stats || null);
    setModel(data?.model || null);
  };

  useEffect(() => {
    fetch('/api/bid-history')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load bid history');
        return res.json();
      })
      .then(applyPayload)
      .catch(() => showToast('Unable to load bid history.', 'error'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleUpload = async (file) => {
    if (!file) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/bid-history/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || 'Upload failed');
      applyPayload(data);
      showToast(data.message || 'Dataset replaced — win model retrained.', 'success');
    } catch (err) {
      showToast(String(err.message || err), 'error');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const winRatePct = stats ? Math.round((stats.overall_win_rate || 0) * 100) : 0;
  const sectorEntries = Object.entries(stats?.win_rate_by_sector || {}).sort((a, b) => b[1] - a[1]);

  if (isLoading) {
    return <div className="h-full flex items-center justify-center text-brand-muted text-sm font-semibold">Loading bid history…</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto animate-page-mount space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-brand-heading tracking-tight">Bidding History</h1>
          <p className="text-brand-muted text-sm mt-1">
            Historical bid outcomes powering sector win rates and the win-probability model.
          </p>
        </div>
        <label className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all cursor-pointer shadow-premium border shrink-0 ${
          isUploading
            ? 'bg-brand-elevated text-brand-muted border-brand-border cursor-wait'
            : 'bg-brand-primary hover:bg-brand-primary/95 text-white border-brand-primary hover:scale-[0.98] active:scale-[0.96]'
        }`}>
          {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
          {isUploading ? 'Retraining model…' : 'Upload New CSV'}
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            disabled={isUploading}
            onChange={(e) => handleUpload(e.target.files?.[0])}
          />
        </label>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Bids', value: String(stats?.total_bids ?? 0), icon: Database },
          { label: 'Overall Win Rate', value: `${winRatePct}%`, icon: Trophy },
          { label: 'Avg Score (Wins)', value: stats?.avg_score_wins != null ? `${Math.round(stats.avg_score_wins)}%` : '—', icon: TrendingUp },
          { label: 'Model Accuracy', value: model?.train_accuracy != null ? `${Math.round(model.train_accuracy * 100)}%` : '—', icon: Activity },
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

      {/* Sector win rates */}
      {sectorEntries.length > 0 && (
        <div className="bg-brand-surface rounded-2xl p-6 border border-brand-border/60 shadow-premium space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-brand-muted border-b border-brand-border/60 pb-3">
            Win Rate by Sector
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-5">
            {sectorEntries.map(([sector, rate]) => (
              <div key={sector} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-brand-muted">{sector}</span>
                  <span className="font-bold text-brand-heading">{Math.round(rate * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-brand-elevated rounded-full overflow-hidden border border-brand-border/20">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${rate >= 0.6 ? 'bg-brand-success' : rate >= 0.5 ? 'bg-brand-primary' : 'bg-brand-warning'}`}
                    style={{ width: `${Math.round(rate * 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Data table */}
      <div className="bg-brand-surface rounded-2xl border border-brand-border/60 overflow-hidden shadow-premium">
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-brand-border/60">
          <h3 className="text-sm font-bold uppercase tracking-wider text-brand-muted">Bid Records</h3>
          <span className="bg-brand-elevated text-xs font-bold px-2.5 py-1 rounded-lg text-brand-muted border border-brand-border">{rows.length} rows</span>
        </div>
        <div className="overflow-x-auto max-h-[480px]">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-brand-elevated z-10 border-b border-brand-border/60">
              <tr>
                {['Bid ID', 'Client', 'Sector', 'Budget', 'Score (%)', 'Outcome', 'Compliance %', 'Gaps Found', 'Bid Manager', 'Submission Date'].map(col => (
                  <th key={col} className="text-left px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-brand-muted whitespace-nowrap">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/40">
              {rows.map((row, i) => (
                <tr key={row['Bid ID'] || i} className="hover:bg-brand-elevated/20 transition-all duration-150">
                  <td className="px-5 py-4 font-mono text-xs font-semibold text-brand-primary whitespace-nowrap">{row['Bid ID']}</td>
                  <td className="px-5 py-4 text-brand-heading font-semibold whitespace-nowrap">{row['Client']}</td>
                  <td className="px-5 py-4 text-brand-muted whitespace-nowrap font-medium">{row['Sector']}</td>
                  <td className="px-5 py-4 font-mono text-brand-body whitespace-nowrap font-semibold">{row['Budget']}</td>
                  <td className="px-5 py-4 font-mono text-brand-body font-bold">{row['Score (%)']}</td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                      String(row['Outcome']).toLowerCase() === 'win'
                        ? 'bg-brand-success/10 text-brand-success border-brand-success/20'
                        : 'bg-brand-danger/10 text-brand-danger border-brand-danger/20'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${String(row['Outcome']).toLowerCase() === 'win' ? 'bg-brand-success' : 'bg-brand-danger'}`} />
                      {row['Outcome']}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-mono text-brand-body font-bold">{row['Compliance %']}</td>
                  <td className="px-5 py-4 font-mono text-brand-body font-bold">{row['Gaps Found']}</td>
                  <td className="px-5 py-4 text-brand-muted whitespace-nowrap font-medium">{row['Bid Manager']}</td>
                  <td className="px-5 py-4 font-mono text-xs text-brand-muted whitespace-nowrap">{row['Submission Date']}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[10px] font-semibold text-brand-muted max-w-2xl leading-normal uppercase tracking-wide bg-brand-elevated/40 border border-brand-border/60 p-4 rounded-xl">
        Required CSV columns: Sector, Budget, Score (%), Outcome (Win/Loss), Compliance %, Gaps Found.
        Uploading replaces the dataset and retrains the win-probability model immediately — the previous
        file is kept as a backup and restored automatically if the new one fails validation.
      </p>

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
