import {useEffect, useState} from 'preact/hooks';

import {THEME_STORAGE_KEY} from '../shared/document.ts';
import {Icon} from './Icon.tsx';

type Theme = 'system' | 'light' | 'dark';

const NEXT: Record<Theme, Theme> = {
  system: 'light',
  light: 'dark',
  dark: 'system',
};
const LABEL: Record<Theme, string> = {
  system: 'Theme: match system',
  light: 'Theme: light',
  dark: 'Theme: dark',
};

export function ThemeToggle() {
  // Rendered as "system" on the server and for the first client render, then
  // corrected from what the head script already applied.
  const [theme, setTheme] = useState<Theme>('system');

  useEffect(() => {
    const applied = document.documentElement.dataset.theme;
    if (applied === 'light' || applied === 'dark') setTheme(applied);
  }, []);

  function cycle() {
    const next = NEXT[theme];
    setTheme(next);

    if (next === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = next;

    try {
      if (next === 'system') localStorage.removeItem(THEME_STORAGE_KEY);
      else localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable (private windows); the choice just won't stick.
    }
  }

  return (
    <button
      type="button"
      class="IconButton"
      onClick={cycle}
      aria-label={`${LABEL[theme]}. Change theme`}
      title={LABEL[theme]}
    >
      <Icon
        name={theme === 'light' ? 'sun' : theme === 'dark' ? 'moon' : 'system'}
      />
    </button>
  );
}
