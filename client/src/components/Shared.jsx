import React from 'react';

export const routes = [
  { key: 'campaign', label: 'Tạo chiến dịch', number: '01', href: '#/campaign' },
  { key: 'applications', label: 'Duyệt hồ sơ', number: '02', href: '#/applications' },
  { key: 'schedule', label: 'Xếp lịch phỏng vấn', number: '03', href: '#/schedule' },
];

export function BrandMark({ className = 'h-9 w-9 rounded-xl' }) {
  return (
    <span
      aria-hidden="true"
      className={`brand-emblem grid shrink-0 place-items-center text-white ${className}`}
    >
      <svg
        className="h-[72%] w-[72%]"
        viewBox="0 0 32 32"
        fill="none"
      >
        <path
          d="M21.2 10.4A7.8 7.8 0 1 0 21.2 21.6"
          stroke="currentColor"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d="M14.4 16H20.6"
          stroke="#7dd3fc"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="23.6" cy="16" r="2.5" fill="#7dd3fc" />
      </svg>
    </span>
  );
}

export function Status({ value }) {
  const key = String(value).toLowerCase().replaceAll(' ', '-');
  return <span className={`status-pill status-${key}`}>{value}</span>;
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const variants = {
    primary: 'btn-primary-depth border-transparent bg-teal-700 text-white hover:bg-teal-800',
    secondary: 'btn-secondary-depth border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50',
    quiet: 'border-transparent bg-transparent text-slate-600 hover:bg-slate-100',
    danger: 'btn-secondary-depth border-red-200 bg-white text-red-700 hover:border-red-300 hover:bg-red-50',
  };
  return <button className={`university-button inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-bold sm:text-base disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`} {...props}>{children}</button>;
}

export function ButtonLink({ href, children, variant = 'primary', className = '', ...props }) {
  const variants = {
    primary: 'btn-primary-depth border-transparent bg-teal-700 text-white hover:bg-teal-800',
    secondary: 'btn-secondary-depth border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50',
    quiet: 'border-transparent bg-transparent text-slate-700 hover:bg-slate-100',
    danger: 'btn-secondary-depth border-red-200 bg-white text-red-700 hover:border-red-300 hover:bg-red-50',
  };
  return <a href={href} className={`university-button inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-bold no-underline sm:text-base ${variants[variant]} ${className}`} {...props}>{children}</a>;
}

export function Field({ label, error, hint, className = '', id, children, required = false }) {
  return <div className={`min-w-0 space-y-1.5 ${className}`}>
    <label htmlFor={id} className="block text-sm font-bold text-slate-700 sm:text-[0.9375rem]">{label}{required && <span className="ml-1 text-red-600">*</span>}</label>
    {React.cloneElement(children, { 'aria-required': required || undefined,
      'aria-invalid': Boolean(error) || children.props['aria-invalid'],
      'aria-describedby': [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined })}
    {hint && <p id={`${id}-hint`} className="text-sm text-slate-500">{hint}</p>}
    {error && <p id={`${id}-error`} className="text-sm font-semibold text-red-700" role="alert">{error}</p>}
  </div>;
}

export const inputClass = 'university-input min-h-11 w-full rounded-xl border border-slate-300/80 bg-white px-3.5 text-base text-slate-800 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none';

export function PageHeading({ eyebrow, title, description, action }) {
  return <div className="mb-5 flex flex-col justify-between gap-3 sm:mb-6 sm:flex-row sm:items-end">
    <div className="min-w-0">
      <p className="mb-1 text-xs font-extrabold uppercase tracking-[.15em] text-teal-700 sm:text-sm">{eyebrow}</p>
      <h1 className="university-heading font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
      {description && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">{description}</p>}
    </div>
    {action && <div className="flex shrink-0 gap-2">{action}</div>}
  </div>;
}

export function Card({ title, subtitle, action, children, className = '' }) {
  return <section className={`university-card overflow-hidden rounded-2xl border border-slate-200 bg-white ${className}`}>
    {(title || subtitle || action) && <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/55 px-5 py-4 sm:px-6"><div className="min-w-0">{title && <h2 className="font-display text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">{title}</h2>}{subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}</div>{action}</div>}
    {children}
  </section>;
}

export function Notice({ children, tone = 'teal' }) {
  const styles = tone === 'amber' ? 'border-amber-300 bg-amber-50 text-amber-950' : 'border-teal-200 bg-teal-50 text-teal-950';
  const iconColor = tone === 'amber' ? 'text-amber-700' : 'text-teal-700';
  return <div className={`university-notice flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-6 sm:text-base ${styles}`} role="status"><svg aria-hidden="true" className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4m0-4h.01" /></svg><div className="min-w-0">{children}</div></div>;
}

export function StatusMessage({ children, role = 'status' }) {
  return <p className="min-h-5 text-base font-medium text-teal-800" aria-live="polite" role={role}>{children}</p>;
}

export function formatDate(value) {
  if (!value) return 'Chưa xác định';
  if (Number.isNaN(Date.parse(`${value}T00:00:00Z`))) return 'Ngày không hợp lệ';
  return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
}

export function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
