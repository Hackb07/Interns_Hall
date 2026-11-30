import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { cn, uid } from '@/lib/utils';

type Tone = 'success' | 'error' | 'info' | 'warning';

interface ToastInput {
  title: string;
  description?: string;
  tone?: Tone;
  duration?: number;
}

interface Toast extends ToastInput {
  id: string;
}

interface ToastContextValue {
  toast: (input: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_STYLES: Record<Tone, { ring: string; icon: ReactNode; bar: string }> = {
  success: {
    ring: 'ring-emerald-200',
    bar: 'bg-emerald-500',
    icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
  },
  error: {
    ring: 'ring-rose-200',
    bar: 'bg-rose-500',
    icon: <XCircle className="h-5 w-5 text-rose-600" />,
  },
  warning: {
    ring: 'ring-amber-200',
    bar: 'bg-amber-500',
    icon: <AlertTriangle className="h-5 w-5 text-amber-600" />,
  },
  info: {
    ring: 'ring-brand-200',
    bar: 'bg-brand-500',
    icon: <Info className="h-5 w-5 text-brand-600" />,
  },
};

function ToastRow({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
  const tone = TONE_STYLES[toast.tone ?? 'info'];
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.duration ?? 4200);
    return () => window.clearTimeout(timer);
  }, [toast.id, toast.duration, onDismiss]);

  return (
    <div
      className={cn(
        'pointer-events-auto relative w-[340px] overflow-hidden rounded-xl border border-ink-900/5 bg-white p-4 pl-5 shadow-lift ring-1',
        tone.ring,
      )}
      role="status"
    >
      <span className={cn('absolute inset-y-0 left-0 w-1', tone.bar)} />
      <div className="flex gap-3">
        <div className="pt-0.5">{tone.icon}</div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink-900">{toast.title}</p>
          {toast.description ? (
            <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{toast.description}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          className="rounded-md p-1 text-ink-300 transition hover:bg-canvas hover:text-ink-700"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback((input: ToastInput) => {
    const item: Toast = { ...input, id: uid('toast') };
    setToasts((current) => [...current.slice(-3), item]);
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[80] flex flex-col gap-2">
        {toasts.map((item) => (
          <ToastRow key={item.id} toast={item} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider.');
  return context;
}
