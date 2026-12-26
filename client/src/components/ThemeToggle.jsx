import React from 'react';
import { Button } from './Shared.jsx';

export default function ThemeToggle({ theme, onToggleTheme, className = '' }) {
  return (
    <Button
      type="button"
      variant="secondary"
      className={`theme-toggle px-3.5 ${className}`}
      aria-label={
        theme === 'dark'
          ? 'Chuyển sang giao diện sáng'
          : 'Chuyển sang giao diện tối'
      }
      aria-pressed={theme === 'dark'}
      onClick={onToggleTheme}
    >
      {theme === 'dark' ? (
        <svg
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-amber-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-teal-700"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      )}
      <span>{theme === 'dark' ? 'Sáng' : 'Tối'}</span>
    </Button>
  );
}
