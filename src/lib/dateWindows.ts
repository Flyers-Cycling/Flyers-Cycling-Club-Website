// Some parts of the site change on a date: registration opens and closes, the kit store
// closes. The site is static, so each date-dependent part is built in every state it can be
// in, and each state carries the Utah calendar days it applies to. At build time the states
// that don't apply today get `hidden`. A small script in BaseLayout checks again in the
// visitor's browser, so the page is right on the day even if the nightly rebuild is late.

import { todayInUtah } from './events';

/** The calendar days (Utah time, inclusive) when something shows. A missing end is open-ended. */
export interface DateWindow {
  from?: string;
  until?: string;
}

/** Something that applies only during a date window. */
export interface Timed<T> {
  value: T;
  window: DateWindow;
}

/** A window that never applies. */
export const NEVER: DateWindow = { from: '9999-12-31', until: '0000-01-01' };

/** "2026-12-15" + 1 → "2026-12-16" */
export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function inWindow(window: DateWindow, today: string = todayInUtah()): boolean {
  return (!window.from || today >= window.from) && (!window.until || today <= window.until);
}

/** The value whose window includes today, or the first one if none does. */
export function pickForToday<T>(states: Timed<T>[], today: string = todayInUtah()): T {
  return (states.find((state) => inWindow(state.window, today)) ?? states[0]).value;
}

/**
 * Attributes for an element that should only show during `window`. Spread them onto the
 * element: `<a {...windowAttrs(state.window)}>`. An element with no date limits gets none.
 */
export function windowAttrs(window: DateWindow, today: string = todayInUtah()) {
  if (!window.from && !window.until) return {};
  return {
    'data-show-from': window.from,
    'data-show-until': window.until,
    hidden: !inWindow(window, today),
  };
}

/** Shows or hides every date-limited element on the page for `today`. Runs in the browser. */
export function applyDateWindows(root: ParentNode, today: string): void {
  for (const el of root.querySelectorAll<HTMLElement>('[data-show-from], [data-show-until]')) {
    el.hidden = !inWindow({ from: el.dataset.showFrom, until: el.dataset.showUntil }, today);
  }
}
