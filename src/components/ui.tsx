import {
  forwardRef,
  useEffect,
  useId,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { createPortal } from 'react-dom';
import { Loader2, X } from 'lucide-react';
import { avatarGradient, cn, initials } from '@/lib/utils';

/* ---------------------------------- Button --------------------------------- */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-[#27272b] text-white hover:bg-black active:bg-black disabled:bg-[#d2d4d7]',
  secondary:
    'bg-[#5551ff] text-white hover:bg-[#4541ea] disabled:opacity-50',
  ghost: 'text-ink-700 hover:bg-[#e4e9ff] disabled:text-ink-300',
  danger: 'bg-rose-600 text-white shadow-sm hover:bg-rose-700 disabled:bg-rose-300',
  outline:
    'border border-[#5551ff] bg-white text-[#5551ff] hover:bg-[#e4e9ff] disabled:opacity-50',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 gap-1.5 px-4 text-xs',
  md: 'h-10 gap-2 px-5 text-sm',
  lg: 'h-12 gap-2 px-8 text-sm',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = 'primary', size = 'md', loading, icon, children, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(
        'inline-flex select-none items-center justify-center rounded-[60px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed',
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  );
});

export function IconButton({
  label,
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-[12px] text-ink-500 transition hover:bg-[#e4e9ff] hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/* ---------------------------------- Badge ---------------------------------- */

type BadgeTone =
  | 'neutral'
  | 'brand'
  | 'success'
  | 'warning'
  | 'danger'
  | 'violet'
  | 'sky'
  | 'amber';

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: 'bg-slate-100 text-slate-600 ring-slate-200',
  brand: 'bg-brand-50 text-brand-700 ring-brand-200',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  warning: 'bg-amber-50 text-amber-700 ring-amber-200',
  danger: 'bg-rose-50 text-rose-700 ring-rose-200',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200',
  sky: 'bg-sky-50 text-sky-700 ring-sky-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
};

export function Badge({
  tone = 'neutral',
  className,
  children,
  dot,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
  dot?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset',
        BADGE_TONES[tone],
        className,
      )}
    >
      {dot ? <span className={cn('h-1.5 w-1.5 rounded-full', dot)} /> : null}
      {children}
    </span>
  );
}

/* --------------------------------- Avatar ---------------------------------- */

const AVATAR_SIZES = {
  xs: 'h-6 w-6 text-[9px]',
  sm: 'h-8 w-8 text-[10px]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-16 w-16 text-lg',
};

export function Avatar({
  name,
  size = 'md',
  className,
  src,
  ring = false,
}: {
  name: string;
  size?: keyof typeof AVATAR_SIZES;
  className?: string;
  src?: string | null;
  ring?: boolean;
}) {
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold text-white',
        avatarGradient(name || '?'),
        AVATAR_SIZES[size],
        ring && 'ring-2 ring-white',
        className,
      )}
      title={name}
    >
      {src ? (
        <img src={src} alt={name} className="h-full w-full object-cover" />
      ) : (
        initials(name || '?')
      )}
    </span>
  );
}

export function AvatarGroup({
  names,
  max = 4,
  size = 'sm',
}: {
  names: string[];
  max?: number;
  size?: keyof typeof AVATAR_SIZES;
}) {
  const visible = names.slice(0, max);
  const extra = names.length - visible.length;
  return (
    <div className="flex items-center">
      {visible.map((name, index) => (
        <Avatar
          key={`${name}-${index}`}
          name={name}
          size={size}
          ring
          className={index === 0 ? '' : '-ml-2'}
        />
      ))}
      {extra > 0 ? (
        <span
          className={cn(
            '-ml-2 inline-flex items-center justify-center rounded-full bg-ink-900/10 text-[10px] font-semibold text-ink-700 ring-2 ring-white',
            AVATAR_SIZES[size],
          )}
        >
          +{extra}
        </span>
      ) : null}
    </div>
  );
}

/* ---------------------------------- Cards ---------------------------------- */

export function Card({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('surface', className)} {...props}>
      {children}
    </div>
  );
}

export function SectionHeader({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div>
        <h2 className="text-base font-semibold tracking-tight text-ink-900">{title}</h2>
        {description ? <p className="mt-1 text-sm text-ink-500">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

/* --------------------------------- Progress -------------------------------- */

export function Progress({
  value,
  className,
  barClassName,
}: {
  value: number;
  className?: string;
  barClassName?: string;
}) {
  const width = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className={cn('h-2 w-full overflow-hidden rounded-full bg-ink-900/[0.07]', className)}
      role="progressbar"
      aria-valuenow={width}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn('h-full rounded-full bg-brand-500 transition-all duration-500', barClassName)}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

/* ---------------------------------- Fields --------------------------------- */

export interface FieldProps {
  label?: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
}

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & FieldProps
>(function Input({ label, hint, error, className, containerClassName, id, ...props }, ref) {
  const generated = useId();
  const inputId = id ?? props.name ?? generated;
  return (
    <div className={containerClassName}>
      {label ? (
        <label htmlFor={inputId} className="field-label">
          {label}
        </label>
      ) : null}
      <input
        ref={ref}
        id={inputId}
        className={cn('field-base', error && 'border-rose-300 focus:border-rose-400', className)}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-ink-400">{hint}</p>
      ) : null}
    </div>
  );
});

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps
>(function Textarea({ label, hint, error, className, containerClassName, id, ...props }, ref) {
  const generated = useId();
  const inputId = id ?? props.name ?? generated;
  return (
    <div className={containerClassName}>
      {label ? (
        <label htmlFor={inputId} className="field-label">
          {label}
        </label>
      ) : null}
      <textarea
        ref={ref}
        id={inputId}
        className={cn(
          'field-base min-h-[96px] resize-y',
          error && 'border-rose-300 focus:border-rose-400',
          className,
        )}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-ink-400">{hint}</p>
      ) : null}
    </div>
  );
});

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> & FieldProps
>(function Select({ label, hint, error, className, containerClassName, id, children, ...props }, ref) {
  const generated = useId();
  const inputId = id ?? props.name ?? generated;
  return (
    <div className={containerClassName}>
      {label ? (
        <label htmlFor={inputId} className="field-label">
          {label}
        </label>
      ) : null}
      <select
        ref={ref}
        id={inputId}
        className={cn('field-base appearance-none bg-white pr-9', className)}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23656b82' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 0.75rem center',
        }}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-ink-400">{hint}</p>
      ) : null}
    </div>
  );
});

/* ---------------------------------- Dialog --------------------------------- */

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
  };

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto p-4 sm:items-center sm:p-6">
      <div
        className="fixed inset-0 bg-ink-900/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'relative my-4 w-full animate-fade-up rounded-2xl border border-white/50 bg-white shadow-lift sm:my-0',
          widths[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-900/[0.06] px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-ink-900">{title}</h2>
            {description ? <p className="mt-1 text-sm text-ink-500">{description}</p> : null}
          </div>
          <IconButton label="Close dialog" onClick={onClose} className="-mr-2 -mt-1">
            <X className="h-5 w-5" />
          </IconButton>
        </div>
        <div className="max-h-[calc(100vh-14rem)] overflow-y-auto px-6 py-5 scroll-thin">
          {children}
        </div>
        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-ink-900/[0.06] bg-canvas/60 px-6 py-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[60]">
      <div
        className="absolute inset-0 bg-ink-900/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="absolute inset-y-0 right-0 flex w-full max-w-[620px] animate-fade-up flex-col border-l border-ink-900/10 bg-white shadow-lift"
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-900/[0.06] px-6 py-5">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold tracking-tight text-ink-900">{title}</h2>
            {subtitle ? <div className="mt-1 text-sm text-ink-500">{subtitle}</div> : null}
          </div>
          <IconButton label="Close panel" onClick={onClose} className="-mr-2 -mt-1 shrink-0">
            <X className="h-5 w-5" />
          </IconButton>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5 scroll-thin">{children}</div>
        {footer ? (
          <div className="border-t border-ink-900/[0.06] bg-canvas/60 px-6 py-4">{footer}</div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

/* ---------------------------------- Tabs ----------------------------------- */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: Array<{ value: T; label: string; count?: number }>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'inline-flex flex-wrap items-center gap-1 rounded-[60px] border border-[#e4e7ed] bg-white p-1',
        className,
      )}
      role="tablist"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-[60px] px-3 py-1.5 text-xs font-medium transition',
            value === option.value
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-ink-500 hover:bg-canvas hover:text-ink-900',
          )}
        >
          {option.label}
          {typeof option.count === 'number' ? (
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                value === option.value ? 'bg-white/20 text-white' : 'bg-ink-900/[0.06] text-ink-500',
              )}
            >
              {option.count}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
}

/* -------------------------------- Empty state ------------------------------ */

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-900/10 bg-white/60 px-6 py-12 text-center',
        className,
      )}
    >
      {icon ? (
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          {icon}
        </div>
      ) : null}
      <p className="text-sm font-semibold text-ink-900">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-sm leading-relaxed text-ink-500">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

/* --------------------------------- Skeleton -------------------------------- */

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn('relative overflow-hidden rounded-lg bg-ink-900/[0.06]', className)}>
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-white/60" />
    </div>
  );
}

/* -------------------------------- Rich text -------------------------------- */

function inline(text: string) {
  const pieces = text.split(/(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_)/g);
  return pieces.map((piece, index) => {
    if (piece.startsWith('**') && piece.endsWith('**')) {
      return <strong key={index}>{piece.slice(2, -2)}</strong>;
    }
    if (piece.startsWith('`') && piece.endsWith('`')) {
      return <code key={index}>{piece.slice(1, -1)}</code>;
    }
    if (piece.startsWith('_') && piece.endsWith('_')) {
      return <em key={index}>{piece.slice(1, -1)}</em>;
    }
    return piece;
  });
}

export function RichText({ text, className }: { text: string; className?: string }) {
  const lines = text.split('\n');
  return (
    <div className={cn('prose-portal', className)}>
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={index} className="h-2" />;
        if (/^###\s+/.test(trimmed)) {
          return (
            <h4 key={index} className="mb-1 mt-3 text-sm font-semibold text-ink-900">
              {trimmed.replace(/^###\s+/, '')}
            </h4>
          );
        }
        if (/^##\s+/.test(trimmed)) {
          return (
            <h3 key={index} className="mb-1 mt-3 text-base font-semibold text-ink-900">
              {trimmed.replace(/^##\s+/, '')}
            </h3>
          );
        }
        if (/^[•\-]\s+/.test(trimmed)) {
          return (
            <div key={index} className="flex gap-2 py-0.5 pl-0.5">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-brand-400" />
              <span>{inline(trimmed.replace(/^[•\-]\s+/, ''))}</span>
            </div>
          );
        }
        if (/^\d+\.\s+/.test(trimmed)) {
          return (
            <div key={index} className="py-0.5 pl-1">
              {inline(trimmed)}
            </div>
          );
        }
        if (/^\*\*[^*]+\*\*$/.test(trimmed)) {
          return (
            <p key={index} className="mt-2 text-sm font-semibold text-ink-900">
              {trimmed.slice(2, -2)}
            </p>
          );
        }
        return (
          <p key={index} className="py-0.5">
            {inline(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

/* ---------------------------------- Misc ----------------------------------- */

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-ink-900/10 bg-canvas px-1.5 py-0.5 font-sans text-[10px] font-semibold text-ink-400">
      {children}
    </kbd>
  );
}

export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: 'h-8 w-8 rounded-lg text-[11px]',
    md: 'h-9 w-9 rounded-[10px] text-xs',
    lg: 'h-12 w-12 rounded-2xl text-base',
  };
  return (
    <span
      className={cn(
        'relative inline-flex items-center justify-center overflow-hidden bg-[#27272b] font-bold text-white',
        sizes[size],
      )}
      aria-hidden="true"
    >
      <span className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-white/20" />
      <svg width="60%" height="60%" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2.5 14.3 9l6.5 2.3-6.5 2.3L12 20l-2.3-6.4L3.2 11.3 9.7 9 12 2.5Z"
          fill="currentColor"
          fillOpacity="0.95"
        />
      </svg>
    </span>
  );
}

export function InlineCode({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-[0.82em] text-brand-700">
      {children}
    </code>
  );
}
