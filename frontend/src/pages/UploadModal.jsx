import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { UploadCloud, X, Check, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function UploadModal({ onClose }) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [nameError, setNameError] = useState('');
  
  // States: idle -> uploading -> parsing -> matching -> scoring -> complete
  const [step, setStep] = useState('idle');
  const [error, setError] = useState('');

  // Lock page scroll while the modal is open
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Escape closes — but never mid-pipeline
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && step === 'idle') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step, onClose]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const normalizeErrorValue = (value) => {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    if (Array.isArray(value)) {
      return value
        .map(normalizeErrorValue)
        .filter(Boolean)
        .join(', ');
    }
    if (typeof value === 'object') {
      if (typeof value.detail !== 'undefined') return normalizeErrorValue(value.detail);
      if (typeof value.message !== 'undefined') return normalizeErrorValue(value.message);
      try {
        return JSON.stringify(value);
      } catch {
        return String(value);
      }
    }
    return String(value);
  };

  const readErrorDetail = async (res, fallback) => {
    try {
      const data = await res.json();
      const detail = normalizeErrorValue(data?.detail);
      if (detail) return detail;
      const message = normalizeErrorValue(data?.message);
      if (message) return message;
      const normalized = normalizeErrorValue(data);
      if (normalized) return normalized;
    } catch {
      try {
        const text = await res.text();
        if (text) return text;
      } catch {
        // ignore parsing failures and use fallback
      }
    }
    return fallback;
  };

  const startAnalysis = async () => {
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setNameError('Bid name must be at least 2 characters long.');
      return;
    }
    if (!file) return;
    setError('');
    setNameError('');
    
    let wsId = '';

    try {
      // Step 1: Upload
      setStep('uploading');
      const formData = new FormData();
      formData.append('name', name);
      formData.append('file', file);
      
      const uploadPromise = fetch('/api/workspaces', { method: 'POST', body: formData });
      const [uploadRes] = await Promise.all([uploadPromise, new Promise(r => setTimeout(r, 800))]);
      if (!uploadRes.ok) throw new Error(await readErrorDetail(uploadRes, 'Upload failed'));
      const uploadData = await uploadRes.json();
      wsId = uploadData.id;

      // Step 2: Parse
      setStep('parsing');
      const parsePromise = fetch(`/api/workspaces/${wsId}/parse`, { method: 'POST' });
      const [parseRes] = await Promise.all([parsePromise, new Promise(r => setTimeout(r, 2000))]);
      if (!parseRes.ok) throw new Error(await readErrorDetail(parseRes, 'Parse failed'));

      // Step 3: Match
      setStep('matching');
      const matchPromise = fetch(`/api/workspaces/${wsId}/match`, { method: 'POST' });
      const [matchRes] = await Promise.all([matchPromise, new Promise(r => setTimeout(r, 1500))]);
      if (!matchRes.ok) throw new Error(await readErrorDetail(matchRes, 'Match failed'));

      // Step 4: Score
      setStep('scoring');
      const scorePromise = fetch(`/api/workspaces/${wsId}/score`, { method: 'POST' });
      const [scoreRes] = await Promise.all([scorePromise, new Promise(r => setTimeout(r, 1000))]);
      if (!scoreRes.ok) throw new Error(await readErrorDetail(scoreRes, 'Score failed'));

      setStep('complete');
      
      // Navigate to workspace view after a brief pause
      setTimeout(() => {
        onClose();
        navigate(`/workspace/${wsId}`);
      }, 800);
      
    } catch (err) {
      console.error('API Error in pipeline:', err);
      setError(normalizeErrorValue(err?.message) || normalizeErrorValue(err) || 'Analysis failed. Please check your connection and try again.');
      setStep('idle');
    }
  };

  const steps = [
    { id: 'uploading', label: 'Upload' },
    { id: 'parsing', label: 'Parse' },
    { id: 'matching', label: 'Match' },
    { id: 'scoring', label: 'Score' }
  ];

  const getStepStatus = (stepId) => {
    const currentIndex = steps.findIndex(s => s.id === step);
    const targetIndex = steps.findIndex(s => s.id === stepId);
    if (step === 'complete' || currentIndex > targetIndex) return 'completed';
    if (currentIndex === targetIndex) return 'active';
    return 'pending';
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-md animate-backdrop"
        onClick={step === 'idle' ? onClose : undefined}
      ></div>

      {/* Modal Card */}
      <div className="relative w-full max-w-[560px] max-h-[90vh] overflow-y-auto bg-brand-surface rounded-2xl shadow-2xl border border-brand-border/60 flex flex-col animate-modal-pop">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-brand-border/60">
          <h2 className="text-lg font-bold text-brand-heading tracking-tight">Analyze a New RFP</h2>
          {step === 'idle' && (
            <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-brand-muted hover:text-brand-heading hover:bg-brand-elevated transition-all">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3.5 text-xs text-rose-600 dark:text-rose-400 font-bold text-center leading-normal">
              {error}
            </div>
          )}
          
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-brand-muted">Bid Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError('');
              }}
              placeholder="e.g. Ministry of IT — Cloud Services RFP 2025"
              className="w-full bg-brand-surface border border-brand-border rounded-xl px-4 py-2.5 text-sm text-brand-body focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all font-semibold shadow-sm"
              disabled={step !== 'idle'}
            />
            {nameError && (
              <p className="text-xs text-rose-500 font-bold">{nameError}</p>
            )}
          </div>

          <div 
            className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all ${
              isDragging 
                ? 'border-brand-primary bg-brand-primary/5' 
                : 'border-brand-border hover:border-brand-muted/80 bg-brand-elevated/20'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {file ? (
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-brand-success/10 border border-brand-success/20 flex items-center justify-center text-brand-success mb-3 shadow-premium">
                  <Check className="w-6 h-6" />
                </div>
                <p className="text-brand-heading font-bold text-sm truncate max-w-[340px] tracking-tight">{file.name}</p>
                <p className="text-brand-muted text-xs font-semibold mt-0.5">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                {step === 'idle' && (
                  <button onClick={() => setFile(null)} className="mt-4 text-xs font-bold text-brand-danger hover:underline">Remove file</button>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <UploadCloud className={`w-10 h-10 mb-3 ${isDragging ? 'text-brand-primary' : 'text-brand-muted'}`} />
                <p className="text-sm font-bold text-brand-heading mb-0.5">
                  {isDragging ? 'Release to upload' : 'Drop your RFP here'}
                </p>
                <p className="text-brand-muted text-xs font-semibold mb-4">PDF or DOCX up to 50MB</p>
                <label className="text-brand-primary text-xs font-bold hover:underline cursor-pointer bg-brand-primary/5 border border-brand-primary/10 rounded-xl px-4 py-2 hover:bg-brand-primary/10 transition-all shadow-sm">
                  Browse Files
                  <input type="file" className="hidden" accept=".pdf,.docx" onChange={(e) => {
                    if (e.target.files?.length) setFile(e.target.files[0]);
                  }} />
                </label>
              </div>
            )}
          </div>

          {/* Progress Pipeline */}
          {step !== 'idle' && (
            <div className="pt-4 border-t border-brand-border/40 space-y-6">
              <div className="flex items-center justify-between relative px-2">
                <div className="absolute left-6 right-6 top-4 h-0.5 bg-brand-border/60 -z-10"></div>
                {steps.map((s, i) => {
                  const status = getStepStatus(s.id);
                  return (
                    <div key={s.id} className="flex flex-col items-center bg-brand-surface px-2.5 z-10">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 mb-2 transition-all ${
                        status === 'completed' ? 'bg-brand-success border-brand-success text-white' :
                        status === 'active' ? 'bg-brand-primary border-brand-primary text-white shadow-premium animate-pulse' :
                        'bg-brand-surface border-brand-border text-brand-muted'
                      }`}>
                        {status === 'completed' ? <Check className="w-4 h-4" /> : <span className="font-mono text-xs font-bold">{i + 1}</span>}
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${status === 'active' ? 'text-brand-primary' : 'text-brand-muted'}`}>
                        {s.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="text-center text-xs font-semibold text-brand-primary animate-pulse bg-brand-primary/5 border border-brand-primary/10 py-2.5 px-4 rounded-xl max-w-sm mx-auto uppercase tracking-wide">
                {step === 'uploading' && 'Uploading document to secure vault...'}
                {step === 'parsing' && 'Extracting requirements and clauses...'}
                {step === 'matching' && 'Matching capabilities via Vector Search...'}
                {step === 'scoring' && 'Running win-probability heuristics...'}
                {step === 'complete' && 'Analysis complete! Opening workspace...'}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-brand-border/60 bg-brand-elevated/20">
          <button
            onClick={startAnalysis}
            disabled={name.trim().length < 2 || !file || step !== 'idle'}
            className="w-full flex justify-center items-center gap-2 bg-brand-primary hover:bg-brand-primary/95 disabled:bg-brand-border disabled:text-brand-muted text-white py-3 rounded-xl font-bold transition-all hover:scale-[0.98] active:scale-[0.96] shadow-premium text-sm"
          >
            {step !== 'idle' && step !== 'complete' ? (
              <><Loader2 className="w-4 h-4 animate-spin shrink-0" /> Analyzing RFP...</>
            ) : (
              'Start Analysis'
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
