export default function StatusBadge({ status, type = 'status' }) {
  let colors = 'bg-brand-elevated text-brand-muted border-brand-border';
  let dotColor = 'bg-brand-muted';
  let pulse = false;

  const sNorm = String(status || '').toUpperCase();

  if (type === 'decision') {
    if (sNorm === 'GO') {
      colors = 'bg-brand-success/10 text-brand-success border-brand-success/20';
      dotColor = 'bg-brand-success';
    } else if (sNorm === 'NO-GO') {
      colors = 'bg-brand-danger/10 text-brand-danger border-brand-danger/20';
      dotColor = 'bg-brand-danger';
    } else if (sNorm === 'CONDITIONAL') {
      colors = 'bg-brand-warning/10 text-brand-warning border-brand-warning/20';
      dotColor = 'bg-brand-warning';
    }
  } else {
    if (sNorm === 'PARSED') {
      colors = 'bg-brand-primary/10 text-brand-primary border-brand-primary/20';
      dotColor = 'bg-brand-primary';
    } else if (sNorm === 'MATCHED') {
      colors = 'bg-brand-primary/20 text-brand-primary border-brand-primary/30';
      dotColor = 'bg-brand-primary';
    } else if (sNorm === 'DRAFTING') {
      colors = 'bg-brand-warning/10 text-brand-warning border-brand-warning/20';
      dotColor = 'bg-brand-warning';
      pulse = true;
    } else if (sNorm === 'DRAFT READY' || sNorm === 'DRAFTED' || sNorm === 'SCORED') {
      colors = 'bg-brand-success/10 text-brand-success border-brand-success/20';
      dotColor = 'bg-brand-success';
    } else if (sNorm === 'EXPORTED') {
      colors = 'bg-brand-elevated text-brand-muted border-brand-border';
      dotColor = 'bg-brand-muted';
    } else if (sNorm.includes('PROCESSING')) {
      pulse = true;
      dotColor = 'bg-brand-primary';
    }
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colors} ${pulse ? 'animate-pulse' : ''}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      {status}
    </span>
  );
}
