import { browser } from '$app/env';
import { Theme } from '#lib/types/Theme.ts';
import { theme as currentTheme } from '#lib/stores/theme.ts';

export function mergeClasses(classesA: string, classesB: string): string {
  const a = classesA.split(' ');
  const b = classesB.split(' ');

  return a.concat(b).join(' ');
}

export function handleSwitchTheme(theme: Theme): Theme {
  currentTheme.set(theme);

  if (!browser) {
    return theme;
  }

  if (theme === Theme.light) {
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', theme);
  }

  if (theme === Theme.dark) {
    document.documentElement.classList.add('dark');
    localStorage.setItem('theme', theme);
  }

  if (theme === Theme.system) {
    localStorage.removeItem('theme');

    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  return theme;
}

export function deviceDpr(): number {
  return browser ? window.devicePixelRatio : 1;
}

export function minmax<T>(i: number, modulo: number, min: T, max: T): T {
  return (i + 1) % modulo === 0 ? max : min;
}

export function hexToHsl(hex: string) {
  hex = hex.replace(/#/g, '');

  if (hex.length === 3) {
    hex = hex
      .split('')
      .map(function (hex) {
        return hex + hex;
      })
      .join('');
  }

  const result = /^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})[\da-z]{0,0}$/i.exec(hex);

  if (!result) {
    return {
      h: 1,
      s: 1,
      l: 1,
    };
  }

  const r = parseInt(result[1], 16) / 255;
  const g = parseInt(result[2], 16) / 255;
  const b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h: number;
  let s: number;
  let l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = 0;
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  s = s * 100;
  s = Math.round(s);
  l = l * 100;
  l = Math.round(l);
  h = Math.round(360 * h);

  return {
    h: h,
    s: s,
    l: l,
  };
}

export function translateStringToTheme(theme: string) {
  if (theme === 'LIGHT') {
    return Theme.light;
  }

  if (theme === 'DARK') {
    return Theme.dark;
  }

  return Theme.system;
}

export function translateThemeToIndex(theme: Theme) {
  if (theme === 'LIGHT') {
    return 0;
  }

  if (theme === 'DARK') {
    return 1;
  }

  return 2;
}

export function determineTheme(theme: Theme) {
  if (theme !== 'SYSTEM') {
    return theme;
  }

  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return Theme.dark;
  }

  return Theme.light;
}

/**
 * Get the current theme from local storage. Defaults to Theme.system.
 */
export function getTheme() {
  if (!browser) {
    return Theme.none;
  }
  const theme = window.localStorage.getItem('theme') ?? 'SYSTEM';
  return translateStringToTheme(theme);
}
