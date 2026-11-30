import React from 'react';
import { Button } from './Shared.jsx';

export default function ThemeToggle({ theme, onToggleTheme }) {
  return (
    <Button
      type="button"
      variant="secondary"
      className="theme-toggle"
      aria-label={
        theme === 'dark'
          ? 'Chuyển sang giao diện sáng'
          : 'Chuyển sang giao diện tối'
      }
      aria-pressed={theme === 'dark'}
      onClick={onToggleTheme}
    >
      <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
      {theme === 'dark' ? 'Sáng' : 'Tối'}
    </Button>
  );
}
