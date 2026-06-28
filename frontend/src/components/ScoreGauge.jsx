import { useEffect, useState } from 'react';

export default function ScoreGauge({ score, decision }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(score);
    }, 100);
    return () => clearTimeout(timer);
  }, [score]);

  const radius = 88;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  let color = 'stroke-brand-success';
  let textColor = 'text-brand-success';
  let bgColor = 'bg-brand-success/10';
  let border = 'border-brand-success/20';

  if (decision === 'NO-GO') {
    color = 'stroke-brand-danger';
    textColor = 'text-brand-danger';
    bgColor = 'bg-brand-danger/10';
    border = 'border-brand-danger/20';
  } else if (decision === 'CONDITIONAL') {
    color = 'stroke-brand-warning';
    textColor = 'text-brand-warning';
    bgColor = 'bg-brand-warning/10';
    border = 'border-brand-warning/20';
  }

  return (
    <div className="relative flex items-center justify-center w-[200px] h-[200px] mx-auto select-none">
      <svg className="transform -rotate-90 w-full h-full">
        {/* Background Circle */}
        <circle
          cx="100"
          cy="100"
          r={radius}
          stroke="var(--brand-border)"
          strokeWidth="10"
          fill="transparent"
          className="opacity-40"
        />
        {/* Progress Circle */}
        <circle
          cx="100"
          cy="100"
          r={radius}
          stroke=""
          strokeWidth="10"
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className={`transition-all duration-1000 ease-out ${color}`}
          style={{ transitionDuration: '1000ms' }}
        />
      </svg>
      <div className={`absolute inset-4 rounded-full ${bgColor} flex flex-col items-center justify-center border ${border} shadow-premium`}>
        <span className="text-4xl font-extrabold text-brand-heading tracking-tight">{animatedScore}%</span>
        {decision && (
          <span className={`text-[10px] font-extrabold uppercase tracking-wider mt-1.5 px-2 py-0.5 rounded-full ${textColor} bg-brand-surface border border-brand-border shadow-sm`}>
            {decision}
          </span>
        )}
      </div>
    </div>
  );
}
