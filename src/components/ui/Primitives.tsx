import React from 'react';
import {
  Briefcase,
  Building2,
  CalendarHeart,
  Car,
  Check,
  ChevronRight,
  Compass,
  Cpu,
  GraduationCap,
  HeartPulse,
  Home,
  ShoppingBag,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
  UtensilsCrossed,
} from 'lucide-react';
import { Link } from 'react-router-dom';

// ---------- Category Icon Resolver ----------
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  UtensilsCrossed,
  Sparkles,
  GraduationCap,
  CalendarHeart,
  HeartPulse,
  Home,
  Briefcase,
  Building2,
  ShoppingBag,
  Cpu,
  Compass,
  Car,
};

export function CategoryIcon({ name, className = 'w-5 h-5' }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name] || Sparkles;
  return <Icon className={className} />;
}

// ---------- Button ----------
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'icon' | 'danger' | 'navy';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  const sizeCls =
    variant === 'icon'
      ? size === 'sm'
        ? 'w-9 h-9 p-0'
        : size === 'lg'
        ? 'w-12 h-12 p-0'
        : 'w-11 h-11 p-0'
      : size === 'sm'
      ? 'px-3.5 py-2 text-xs min-h-[38px]'
      : size === 'lg'
      ? 'px-6 py-3.5 text-sm min-h-[48px]'
      : 'px-5 py-2.5 text-sm min-h-[44px]';

  const variantCls = {
    primary: 'bp-btn-primary text-white font-semibold',
    navy: 'bg-[#1E2A5E] text-white font-semibold hover:bg-[#2E3D7A] shadow-sm active:scale-[0.985]',
    secondary:
      'bg-white text-[#1E2A5E] border border-[#EBE4DA] hover:border-[#E2682B]/40 hover:bg-[#FFF3E6]/60 font-semibold',
    ghost: 'bg-transparent text-[#1E2A5E] hover:bg-[#FFF3E6] font-medium',
    icon: 'bg-white/90 text-[#1E2A5E] border border-[#EBE4DA] hover:border-[#E2682B]/40 hover:bg-[#FFF3E6]',
    danger: 'bg-[#C9423B] text-white hover:bg-[#B2352E] font-semibold',
  }[variant];

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${sizeCls} ${variantCls} ${className}`}
      {...rest}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  );
}

// ---------- Input / Select / Textarea ----------
interface FieldWrapperProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  htmlFor?: string;
  children: React.ReactNode;
}

export function FieldWrapper({ label, error, hint, required, htmlFor, children }: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-medium text-[#1B2140]">
          {label}
          {required && <span className="text-[#E2682B] ml-1">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-[#C9423B] font-medium" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-[#5B6280]">{hint}</p>
      ) : null}
    </div>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export function Input({
  label,
  error,
  hint,
  leftIcon,
  rightSlot,
  className = '',
  id,
  required,
  ...rest
}: InputProps) {
  const inputId = id || (label ? `inp-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : undefined);
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required} htmlFor={inputId}>
      <div className="relative flex items-center">
        {leftIcon && <span className="absolute left-3.5 text-[#5B6280] pointer-events-none">{leftIcon}</span>}
        <input
          id={inputId}
          required={required}
          className={`w-full min-h-[44px] rounded-2xl bg-white border ${
            error ? 'border-[#C9423B]' : 'border-[#EBE4DA] focus:border-[#E2682B]'
          } px-4 py-2.5 text-sm text-[#1B2140] placeholder:text-[#8E94AC] transition-colors focus:ring-2 focus:ring-[#E2682B]/15 outline-none ${
            leftIcon ? 'pl-10' : ''
          } ${rightSlot ? 'pr-11' : ''} ${className}`}
          {...rest}
        />
        {rightSlot && <div className="absolute right-2.5 flex items-center">{rightSlot}</div>}
      </div>
    </FieldWrapper>
  );
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: { label: string; value: string }[];
}

export function Select({ label, error, hint, options, className = '', id, required, ...rest }: SelectProps) {
  const selectId = id || (label ? `sel-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : undefined);
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required} htmlFor={selectId}>
      <select
        id={selectId}
        required={required}
        className={`w-full min-h-[44px] rounded-2xl bg-white border ${
          error ? 'border-[#C9423B]' : 'border-[#EBE4DA] focus:border-[#E2682B]'
        } px-4 py-2.5 text-sm text-[#1B2140] transition-colors focus:ring-2 focus:ring-[#E2682B]/15 outline-none cursor-pointer ${className}`}
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldWrapper>
  );
}

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Textarea({ label, error, hint, className = '', id, required, ...rest }: TextareaProps) {
  const taId = id || (label ? `ta-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : undefined);
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required} htmlFor={taId}>
      <textarea
        id={taId}
        required={required}
        className={`w-full min-h-[104px] rounded-2xl bg-white border ${
          error ? 'border-[#C9423B]' : 'border-[#EBE4DA] focus:border-[#E2682B]'
        } px-4 py-3 text-sm text-[#1B2140] placeholder:text-[#8E94AC] transition-colors focus:ring-2 focus:ring-[#E2682B]/15 outline-none resize-y ${className}`}
        {...rest}
      />
    </FieldWrapper>
  );
}

// ---------- Checkbox / Radio / Toggle ----------
export function Checkbox({
  checked,
  onChange,
  label,
  id,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: React.ReactNode;
  id?: string;
}) {
  return (
    <label htmlFor={id} className="inline-flex items-start gap-2.5 cursor-pointer select-none text-sm text-[#1B2140]">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 w-4 h-4 rounded accent-[#E2682B] cursor-pointer shrink-0"
      />
      <span>{label}</span>
    </label>
  );
}

export function Radio({
  checked,
  onChange,
  label,
  name,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  name: string;
}) {
  return (
    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-sm text-[#1B2140]">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 accent-[#E2682B] cursor-pointer"
      />
      <span>{label}</span>
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      {(label || description) && (
        <div>
          {label && <p className="text-sm font-medium text-[#1B2140]">{label}</p>}
          {description && <p className="text-xs text-[#5B6280] mt-0.5">{description}</p>}
        </div>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label || 'Toggle switch'}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
          checked ? 'bg-[#E2682B]' : 'bg-[#D8CBB8]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

// ---------- Semantic Status Badge & Interactive Filter Chip ----------
export function Badge({
  children,
  variant = 'neutral',
  className = '',
}: {
  children: React.ReactNode;
  variant?: 'neutral' | 'success' | 'warning' | 'orange' | 'navy' | 'danger' | 'gold';
  className?: string;
}) {
  const styles = {
    neutral: 'bg-[#F5EFE7] text-[#5B6280]',
    success: 'bg-[#E6F5ED] text-[#26734B]',
    warning: 'bg-[#FEF3DB] text-[#9A630A]',
    orange: 'bg-[#FFF0E6] text-[#C8521A]',
    navy: 'bg-[#EEF0FB] text-[#1E2A5E]',
    danger: 'bg-[#FDECEC] text-[#B2352E]',
    gold: 'bg-[#FDF4DC] text-[#8E5B0B]',
  }[variant];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${styles} ${className}`}
    >
      {children}
    </span>
  );
}

export function Chip({
  active,
  onClick,
  children,
  className = '',
}: {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
        active
          ? 'bg-[#1E2A5E] text-white shadow-sm'
          : 'bg-white text-[#1B2140] border border-[#EBE4DA] hover:border-[#E2682B]/40 hover:bg-[#FFF3E6]/70'
      } ${className}`}
    >
      {children}
    </button>
  );
}

// ---------- Avatar & Rating ----------
export function Avatar({
  initials,
  color = '#1E2A5E',
  size = 'md',
}: {
  initials: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dim = size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-14 h-14 text-base' : 'w-10 h-10 text-sm';
  return (
    <div
      style={{ backgroundColor: color }}
      className={`${dim} rounded-2xl text-white font-display font-bold inline-flex items-center justify-center shrink-0 select-none shadow-sm`}
    >
      {(initials || 'BP').slice(0, 2).toUpperCase()}
    </div>
  );
}

export function Rating({
  value,
  count,
  size = 'sm',
  interactive = false,
  onChange,
}: {
  value: number;
  count?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (val: number) => void;
}) {
  const iconDim = size === 'lg' ? 'w-6 h-6' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';
  if (interactive && onChange) {
    return (
      <div className="inline-flex items-center gap-1" role="radiogroup" aria-label="Star rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`Rate ${star} out of 5`}
            className="p-1 cursor-pointer hover:scale-110 transition-transform"
          >
            <Star
              className={`${iconDim} ${
                star <= value ? 'fill-[#F2B33D] text-[#F2B33D]' : 'text-[#D8CBB8]'
              }`}
            />
          </button>
        ))}
      </div>
    );
  }
  return (
    <div className="inline-flex items-center gap-1.5 tabular-nums">
      <div className="inline-flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star
            key={s}
            className={`${iconDim} ${
              s <= Math.round(value) ? 'fill-[#F2B33D] text-[#F2B33D]' : 'text-[#DDD3C5]'
            }`}
          />
        ))}
      </div>
      <span className="font-semibold text-[#1B2140] text-sm">{value.toFixed(1)}</span>
      {typeof count === 'number' && <span className="text-xs text-[#5B6280]">({count})</span>}
    </div>
  );
}

// ---------- Skeleton ----------
export function Skeleton({ className = 'h-4 w-full' }: { className?: string }) {
  return <div className={`bp-skeleton rounded-xl ${className}`} aria-hidden="true" />;
}

// ---------- Pagination ----------
export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <nav className="flex items-center justify-center gap-2 mt-8" aria-label="Pagination">
      <Button
        variant="secondary"
        size="sm"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Previous
      </Button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          aria-current={p === currentPage ? 'page' : undefined}
          className={`w-10 h-10 rounded-xl text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
            p === currentPage
              ? 'bg-[#1E2A5E] text-white'
              : 'bg-white border border-[#EBE4DA] text-[#1B2140] hover:bg-[#FFF3E6]'
          }`}
        >
          {p}
        </button>
      ))}
      <Button
        variant="secondary"
        size="sm"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next
      </Button>
    </nav>
  );
}

// ---------- Breadcrumb ----------
export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-xs text-[#5B6280]">
      {items.map((item, idx) => (
        <React.Fragment key={item.label}>
          {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#A59D92]" />}
          {item.to ? (
            <Link to={item.to} className="hover:text-[#E2682B] transition-colors font-medium">
              {item.label}
            </Link>
          ) : (
            <span className="text-[#1B2140] font-semibold">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

// ---------- StatCard & ChartCard ----------
export function StatCard({
  label,
  value,
  delta,
  positive = true,
  icon,
  sparkline,
}: {
  label: string;
  value: string | number;
  delta?: string;
  positive?: boolean;
  icon?: React.ReactNode;
  sparkline?: number[];
}) {
  const max = sparkline ? Math.max(...sparkline, 1) : 1;
  return (
    <div className="bp-card rounded-[20px] p-5 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#5B6280]">{label}</p>
          <p className="mt-1.5 text-2xl font-display font-bold text-[#1E2A5E] tabular-nums">{value}</p>
        </div>
        {icon && (
          <div className="w-10 h-10 rounded-2xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
      </div>
      <div className="flex items-end justify-between gap-3">
        {delta && (
          <span
            className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
              positive ? 'text-[#3E9B6B]' : 'text-[#C9423B]'
            }`}
          >
            {positive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            {delta}
          </span>
        )}
        {sparkline && (
          <div className="flex items-end gap-1 h-7" aria-hidden="true">
            {sparkline.map((pt, i) => (
              <span
                key={i}
                style={{ height: `${Math.max(20, Math.round((pt / max) * 100))}%` }}
                className="w-1.5 rounded-full bg-[#E2682B]/40"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ChartCard({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bp-card rounded-[22px] p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-display font-bold text-[#1E2A5E]">{title}</h3>
          {subtitle && <p className="text-xs text-[#5B6280] mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

// ---------- Stepper & Timeline ----------
export function Stepper({ steps, currentStep }: { steps: string[]; currentStep: number }) {
  return (
    <ol className="flex items-center w-full gap-2">
      {steps.map((step, i) => {
        const done = i < currentStep;
        const active = i === currentStep;
        return (
          <li key={step} className="flex items-center flex-1 last:flex-none gap-2">
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center tabular-nums ${
                  done
                    ? 'bg-[#3E9B6B] text-white'
                    : active
                    ? 'bg-[#E2682B] text-white'
                    : 'bg-[#F5EFE7] text-[#5B6280]'
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : i + 1}
              </span>
              <span
                className={`text-xs font-semibold hidden sm:inline ${
                  active || done ? 'text-[#1E2A5E]' : 'text-[#5B6280]'
                }`}
              >
                {step}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`h-0.5 flex-1 rounded-full ${done ? 'bg-[#3E9B6B]' : 'bg-[#EBE4DA]'}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function Timeline({
  items,
}: {
  items: { title: string; subtitle?: string; time: string; active?: boolean; done?: boolean }[];
}) {
  return (
    <ol className="space-y-4">
      {items.map((item, idx) => (
        <li key={`${item.title}-${idx}`} className="relative pl-6">
          {idx < items.length - 1 && (
            <span className="absolute left-[7px] top-4 bottom-[-16px] w-0.5 bg-[#EBE4DA]" />
          )}
          <span
            className={`absolute left-0 top-1.5 w-4 h-4 rounded-full border-2 ${
              item.done
                ? 'bg-[#3E9B6B] border-[#3E9B6B]'
                : item.active
                ? 'bg-[#E2682B] border-[#F59E4B]'
                : 'bg-white border-[#D8CBB8]'
            }`}
          />
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-semibold text-[#1B2140]">{item.title}</p>
            <span className="text-xs text-[#5B6280] tabular-nums">{item.time}</span>
          </div>
          {item.subtitle && <p className="text-xs text-[#5B6280] mt-0.5">{item.subtitle}</p>}
        </li>
      ))}
    </ol>
  );
}
