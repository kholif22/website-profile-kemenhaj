import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Info,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import BreadcrumbBanner from './BreadcrumbBanner';

export function Accordion({ items }) {
  const [open, setOpen] = useState(null);
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="accordion-item">
          <button
            className={`accordion-trigger${open === i ? ' open' : ''}`}
            onClick={() => setOpen(open === i ? null : i)}
            aria-expanded={open === i}
          >
            <span className="pr-4 text-left">{item.question}</span>
            {open === i
              ? <ChevronUp size={18} className="flex-shrink-0 transition-transform duration-300" />
              : <ChevronDown size={18} className="flex-shrink-0 transition-transform duration-300" />}
          </button>
          {open === i && (
            <div className="accordion-content">
              {item.answer}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function Badge({ children, variant = 'gold', className = '' }) {
  return (
    <span className={`badge badge-${variant} ${className}`}>
      {children}
    </span>
  );
}

export function LoadingSpinner({ size = 'md', text = 'Memuat...' }) {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div
        className={`${sizes[size]} rounded-full animate-spin`}
        style={{
          border: '3px solid rgba(255,207,0,0.18)',
          borderTopColor: 'var(--color-gold-dark)',
        }}
      />
      {text && (
        <p className="text-xs tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
          {text}
        </p>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title = 'Tidak ada data', description = '', action }) {
  return (
    <div className="empty-state">
      {Icon && <Icon size={56} className="empty-state-icon" style={{ color: 'var(--color-gold)', opacity: 0.35 }} />}
      <h3 className="font-semibold text-base mb-1" style={{ color: 'var(--color-text-primary)' }}>{title}</h3>
      {description && <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>{description}</p>}
      {action && action}
    </div>
  );
}

export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);

  // Simpan callback terbaru tanpa memicu ulang efek (mencegah fokus berpindah
  // dari input ke panel setiap kali form di dalam modal berubah).
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    panelRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;
  const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, rgba(0,0,0,0.65) 0%, rgba(23,23,23,0.72) 100%)',
        backdropFilter: 'blur(6px)',
      }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${sizes[size]} bg-white max-h-[90vh] flex flex-col animate-scale-in`}
        style={{ borderRadius: 'var(--radius-xl)', boxShadow: '0 32px 80px rgba(0,0,0,0.22), 0 8px 24px rgba(0,0,0,0.12)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Modal header with gold accent bar */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <div className="flex items-center gap-3">
            {/* Gold accent line */}
            <span
              className="inline-block w-1 rounded-full"
              style={{ height: '1.25rem', background: 'linear-gradient(180deg, var(--color-gold) 0%, var(--color-gold-dark) 100%)' }}
            />
            <h3 className="font-bold text-base" style={{ color: 'var(--color-black)' }}>{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: 'var(--color-text-secondary)' }}
            onMouseEnter={e => e.currentTarget.style.background = '#f3f4f6'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            aria-label="Tutup"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
        <div className="overflow-y-auto flex-1 p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

export function ConfirmModal({ isOpen, onConfirm, onCancel, title = 'Konfirmasi', message, confirmText = 'Ya, Hapus', cancelText = 'Batal', variant = 'danger' }) {
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKey = (e) => {
      if (e.key === 'Escape') onCancelRef.current();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="bg-white max-w-sm w-full p-6 animate-scale-in"
        style={{ borderRadius: 'var(--radius-xl)', boxShadow: '0 24px 64px rgba(0,0,0,0.18)' }}
      >
        <div className="text-center mb-5">
          <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: variant === 'danger' ? '#fef2f2' : '#fffbeb' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={variant === 'danger' ? '#dc2626' : '#d97706'} strokeWidth="2"><path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
          </div>
          <h4 className="font-bold text-base mb-2" style={{ color: 'var(--color-black)' }}>{title}</h4>
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{message}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}>
            {cancelText}
          </button>
          <button onClick={onConfirm} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors" style={{ background: variant === 'danger' ? 'var(--color-error)' : 'var(--color-gold)' }}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  const pages = [];
  for (let i = 1; i <= totalPages; i++) pages.push(i);

  return (
    <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="Navigasi halaman">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="inline-flex h-10 items-center justify-center gap-1 rounded-lg px-3 text-sm font-medium text-text transition-colors hover:bg-theme-light hover:text-primary-ink disabled:pointer-events-none disabled:opacity-30"
        aria-label="Halaman sebelumnya"
      >
        <ChevronLeft size={16} aria-hidden="true" />
        <span className="hidden sm:inline">Sebelumnya</span>
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          aria-current={p === page ? 'page' : undefined}
          aria-label={`Halaman ${p}`}
          className={`inline-flex h-10 w-10 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
            p === page
              ? 'bg-primary font-bold text-black shadow-[0_2px_8px_rgba(255,207,0,0.4)]'
              : 'text-text hover:bg-theme-light hover:text-primary-ink'
          }`}
        >
          {p}
        </button>
      ))}

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="inline-flex h-10 items-center justify-center gap-1 rounded-lg px-3 text-sm font-medium text-text transition-colors hover:bg-theme-light hover:text-primary-ink disabled:pointer-events-none disabled:opacity-30"
        aria-label="Halaman berikutnya"
      >
        <span className="hidden sm:inline">Selanjutnya</span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}

export function SectionHeader({ title, subtitle, center = true }) {
  return (
    <div className={center ? 'mb-14 text-center' : 'mb-12'}>
      <h2 className={`section-heading ${center ? '' : 'bar-left'}`}>{title}</h2>
      {subtitle && (
        <p
          className={`mt-8 max-w-2xl text-sm leading-relaxed text-text md:text-base ${
            center ? 'mx-auto' : ''
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function PageHeader({ title, subtitle, breadcrumbs }) {
  return <BreadcrumbBanner title={title} subtitle={subtitle} breadcrumbs={breadcrumbs} />;
}

export function FormGroup({ label, required, error, children, hint }) {
  return (
    <div className="mb-4">
      {label && (
        <label className="input-label">
          {label}{' '}
          {required && (
            <span style={{ color: 'var(--color-error)', fontWeight: 500 }}>*</span>
          )}
        </label>
      )}
      {children}
      {hint && (
        <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--color-text-secondary)', opacity: 0.85 }}>
          {hint}
        </p>
      )}
      {error && (
        <p className="text-xs mt-1.5 font-medium" style={{ color: 'var(--color-error)' }}>
          {error}
        </p>
      )}
    </div>
  );
}

export function InfoAlert({ type = 'info', children }) {
  const styles = {
    info: {
      bg: '#eff6ff',
      border: '#bfdbfe',
      text: '#1d4ed8',
      Icon: Info,
    },
    warning: {
      bg: '#fffbeb',
      border: '#fde68a',
      text: '#92400e',
      Icon: AlertTriangle,
    },
    success: {
      bg: '#f0fdf4',
      border: '#bbf7d0',
      text: '#15803d',
      Icon: CheckCircle,
    },
    error: {
      bg: '#fef2f2',
      border: '#fecaca',
      text: '#991b1b',
      Icon: XCircle,
    },
  };
  const s = styles[type];
  const IconComponent = s.Icon;
  return (
    <div
      className="flex gap-3 p-4 rounded-xl text-sm mb-4"
      style={{ background: s.bg, border: `1px solid ${s.border}`, color: s.text }}
    >
      <IconComponent size={16} className="flex-shrink-0 mt-0.5" strokeWidth={2} />
      <div>{children}</div>
    </div>
  );
}
