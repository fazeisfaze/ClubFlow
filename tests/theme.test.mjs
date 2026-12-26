import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  THEME_STORAGE_KEY,
  readThemePreference,
  saveThemePreference,
  toggleTheme,
} from '../client/src/theme.js';

function createStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    values,
  };
}

test('theme preference defaults to light and accepts only a saved dark preference', () => {
  assert.equal(readThemePreference(createStorage()), 'light');
  assert.equal(
    readThemePreference(createStorage({ [THEME_STORAGE_KEY]: 'dark' })),
    'dark',
  );
  assert.equal(
    readThemePreference(createStorage({ [THEME_STORAGE_KEY]: 'sepia' })),
    'light',
  );
});

test('theme preference persists safely when storage is available or blocked', () => {
  const storage = createStorage();
  saveThemePreference('dark', storage);
  assert.equal(storage.getItem(THEME_STORAGE_KEY), 'dark');
  assert.doesNotThrow(() =>
    saveThemePreference('light', {
      setItem() {
        throw new Error('blocked');
      },
    }),
  );
});

test('theme toggle switches between light and dark', () => {
  assert.equal(toggleTheme('light'), 'dark');
  assert.equal(toggleTheme('dark'), 'light');
});

test('the header exposes a labelled pressed-state theme switch and CSS dark surfaces', async () => {
  const app = await readFile(
    new URL('../client/src/App.jsx', import.meta.url),
    'utf8',
  );
  const toggle = await readFile(
    new URL('../client/src/components/ThemeToggle.jsx', import.meta.url),
    'utf8',
  );
  const html = await readFile(
    new URL('../client/index.html', import.meta.url),
    'utf8',
  );
  const css = await readFile(
    new URL('../client/assets/css/styles.css', import.meta.url),
    'utf8',
  );

  assert.match(app, /readThemePreference\(\)/);
  assert.match(app, /theme=\{theme\}\s+onToggleTheme=/);
  assert.match(toggle, /aria-pressed=\{theme === 'dark'\}/);
  assert.match(toggle, /aria-label=\{\s*theme === 'dark'\s*\?[^}]+:[^}]+\}/);
  assert.match(html, /localStorage\.getItem\('clubflow-color-theme'\)/);
  assert.match(css, /:root\[data-theme="dark"\]/);
  assert.match(css, /\[data-theme="dark"\].*bg-white/s);
});

test('dark theme muted text keeps readable contrast on the dark page surface', async () => {
  const css = await readFile(
    new URL('../client/assets/css/styles.css', import.meta.url),
    'utf8',
  );
  const darkTokens = css.match(/:root\[data-theme="dark"\]\s*\{([^}]+)\}/)?.[1];
  const paper = darkTokens?.match(/--university-paper:\s*(#[0-9a-f]{6})/i)?.[1];
  const muted = darkTokens?.match(/--color-slate-400:\s*(#[0-9a-f]{6})/i)?.[1];

  assert.ok(paper, 'dark page surface token exists');
  assert.ok(muted, 'dark muted-text token exists');
  const luminance = (hex) => {
    const channels = [1, 3, 5].map(
      (index) => parseInt(hex.slice(index, index + 2), 16) / 255,
    );
    const linear = channels.map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  const values = [luminance(paper), luminance(muted)].sort((a, b) => b - a);
  assert.ok(
    (values[0] + 0.05) / (values[1] + 0.05) >= 4.5,
    `${muted} on ${paper} must reach 4.5:1`,
  );
});

test('dark interactive teal controls meet WCAG AA contrast and mobile workspace header does not stay sticky', async () => {
  const [css, workspace] = await Promise.all([
    readFile(new URL('../client/assets/css/styles.css', import.meta.url), 'utf8'),
    readFile(new URL('../client/src/features/pa3/Workspace.jsx', import.meta.url), 'utf8'),
  ]);

  const luminance = (hex) => {
    const channels = [1, 3, 5].map(
      (index) => parseInt(hex.slice(index, index + 2), 16) / 255,
    );
    const linear = channels.map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  const contrast = (a, b) => {
    const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (values[0] + 0.05) / (values[1] + 0.05);
  };

  const fileColor = css.match(
    /\[data-theme="dark"\]\s+\[class~="file:text-teal-800"\]::file-selector-button\s*\{\s*color:\s*(#[0-9a-f]{6})/i,
  )?.[1];
  assert.ok(fileColor, 'dark file button text override exists');
  assert.ok(
    contrast(fileColor, '#112236') >= 4.5,
    `${fileColor} on #112236 must reach 4.5:1`,
  );

  const hoverLinkColor = css.match(
    /\[data-theme="dark"\]\s+\[class~="hover:text-teal-800"\]:hover\s*\{\s*color:\s*(#[0-9a-f]{6})/i,
  )?.[1];
  assert.ok(hoverLinkColor, 'dark hover:text-teal-800 override exists');
  assert.ok(
    contrast(hoverLinkColor, '#111827') >= 4.5,
    `${hoverLinkColor} on #111827 must reach 4.5:1`,
  );

  const hoverBtnStops = css.match(
    /\[data-theme="dark"\]\s+\.btn-primary-depth:not\(:disabled\):hover\s*\{[^}]*linear-gradient\([^,]+,\s*(#[0-9a-f]{6})[^,]*,\s*(#[0-9a-f]{6})/i,
  );
  assert.ok(hoverBtnStops, 'dark primary button hover gradient exists');
  assert.ok(
    contrast('#ffffff', hoverBtnStops[1]) >= 4.5,
    `white on ${hoverBtnStops[1]} must reach 4.5:1`,
  );

  assert.match(workspace, /<header className="glass-header sm:sticky sm:top-0/);
});
