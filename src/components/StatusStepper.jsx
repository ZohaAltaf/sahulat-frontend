import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Check, Clock, Navigation, Wrench, XCircle } from 'lucide-react';
import { Badge } from 'flowbite-react';

const FLOW_STEPS = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed'];

function getStepIcon(step) {
  switch (step) {
    case 'Requested':
      return Clock;
    case 'Accepted':
      return Check;
    case 'On the way':
      return Navigation;
    case 'In Progress':
      return Wrench;
    case 'Completed':
      return Check;
    default:
      return XCircle;
  }
}

export function StatusBadge({ status }) {
  const colorMap = {
    Requested: 'info',
    Accepted: 'purple',
    'On the way': 'warning',
    'In Progress': 'purple',
    Completed: 'success',
    Cancelled: 'failure',
  };

  return (
    <Badge color={colorMap[status] || 'info'} size="sm">
      {status}
    </Badge>
  );
}

export function StatusStepper({ currentStatus, history }) {
  const stepperRef = useRef(null);
  const currentIdx = FLOW_STEPS.indexOf(currentStatus);
  const isCancelled = currentStatus === 'Cancelled';

  useEffect(() => {
    if (!stepperRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.step-node-active',
        { scale: 0.88, opacity: 0.7 },
        { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(1.7)' },
      );
      gsap.fromTo(
        '.timeline-entry',
        { opacity: 0, x: -10 },
        {
          opacity: 1,
          x: 0,
          duration: 0.3,
          stagger: 0.05,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      );
    }, stepperRef);
    return () => ctx.revert();
  }, [currentStatus, history.length]);

  return (
    <div ref={stepperRef} className="space-y-8">
      {isCancelled ? (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <XCircle className="h-5 w-5 shrink-0 text-red-600" />
          <span className="font-medium">
            This booking was cancelled. See chronological history below.
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
          {FLOW_STEPS.map((step, idx) => {
            const reached = idx <= currentIdx;
            const isCurrent = idx === currentIdx;
            const Icon = getStepIcon(step);

            return (
              <div
                key={step}
                className={`relative flex flex-col items-start gap-2 rounded-xl border p-3.5 transition-colors ${
                  isCurrent
                    ? 'step-node-active border-emerald-brand bg-emerald-soft/60'
                    : reached
                      ? 'border-emerald-brand/30 bg-white'
                      : 'border-warm-border bg-porcelain/60 opacity-65'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                      isCurrent
                        ? 'bg-emerald-brand text-white'
                        : reached
                          ? 'bg-emerald-brand/15 text-emerald-brand'
                          : 'bg-ivory text-stone-muted'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-mono text-xs tabular-nums text-stone-muted">
                    0{idx + 1}
                  </span>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    reached ? 'text-charcoal' : 'text-stone-muted'
                  }`}
                >
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <div>
        <h4 className="mb-3 font-display text-sm font-semibold text-charcoal">
          Chronological Status History
        </h4>
        <ol className="relative space-y-3 border-s border-warm-border ps-5">
          {history.map((entry, idx) => (
            <li key={`${entry.status}-${entry.timestamp}-${idx}`} className="timeline-entry relative">
              <span
                className={`absolute -start-[25px] top-1.5 flex h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                  idx === history.length - 1 ? 'bg-emerald-brand' : 'bg-heather'
                }`}
              />
              <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-warm-border bg-porcelain/50 px-4 py-2.5">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-charcoal">
                    <span>{entry.status}</span>
                    <span className="text-xs font-normal text-stone-muted">
                      by {entry.actorName} ({entry.actorRole})
                    </span>
                  </div>
                  {entry.note && <p className="text-xs text-stone-muted">{entry.note}</p>}
                </div>
                <time className="font-mono text-xs tabular-nums text-stone-muted">
                  {new Date(entry.timestamp).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </time>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
