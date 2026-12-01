import { siteConfig } from '../data/site';
import { formatEventDate } from './dates';
import { addDays, NEVER, pickForToday, type DateWindow, type Timed } from './dateWindows';
import { todayInUtah } from './events';
import type { RegistrationStatus } from './programs';
import { withBase } from './urls';

/** Which sign-up form a program uses. 'later' means it isn't open for registration yet. */
export type RegistrationForm = 'xc' | 'enduro' | 'later';
export type RegistrationFormLinks = Record<Exclude<RegistrationForm, 'later'>, string>;

export interface RegistrationCta {
  href: string;
  label: string;
  external: boolean;
  isOpen: boolean;
}

/** "Tue, Dec 1": the registration open date without the year. */
export function registrationOpensLabel(opensDate: string = siteConfig.registration.opensDate) {
  return formatEventDate(opensDate).replace(/, \d{4}$/, '');
}

/** "Tue, Dec 15": a program's last day of registration without the year, or '' if not set. */
export function registrationClosesLabel(
  closesDate: string = siteConfig.registration.closesDates.xc,
) {
  return closesDate ? formatEventDate(closesDate).replace(/, \d{4}$/, '') : '';
}

/** True once a form's close date has passed (Utah time). */
export function registrationClosed(
  form: RegistrationForm,
  today: string = todayInUtah(),
  closesDates: RegistrationFormLinks = siteConfig.registration.closesDates,
): boolean {
  if (form === 'later') return false;
  const closes = closesDates[form];
  return Boolean(closes) && today > closes;
}

/**
 * The form links as of `today` (Utah time). Before opensDate every link is hidden, so the links
 * can sit in site.ts early and go live on their own. After a form's close date its link is hidden
 * again. flyerscycling.org (Cloudflare) rebuilds just after midnight Utah time through
 * .github/workflows/cloudflare-daily-rebuild.yml, so the buttons switch over early on opensDate.
 */
export function liveFormLinks(
  links: RegistrationFormLinks = siteConfig.registration.forms,
  opensDate: string = siteConfig.registration.opensDate,
  today: string = todayInUtah(),
  closesDates: RegistrationFormLinks = siteConfig.registration.closesDates,
): RegistrationFormLinks {
  return Object.fromEntries(
    Object.entries(links).map(([key, url]) => {
      const form = key as keyof RegistrationFormLinks;
      const live = today >= opensDate && !registrationClosed(form, today, closesDates);
      return [key, live ? url : ''];
    }),
  ) as RegistrationFormLinks;
}

/** The form link for a program, or '' if it isn't set yet. */
export function registrationFormUrl(
  form: RegistrationForm,
  links: RegistrationFormLinks = liveFormLinks(),
): string {
  return form === 'later' ? '' : links[form].trim();
}

/** True once any program's form link is in site.ts. */
export function anyRegistrationOpen(links: RegistrationFormLinks = liveFormLinks()): boolean {
  return Object.values(links).some((url) => url.trim() !== '');
}

/**
 * Where a program's "Register" button should go. Once its form link is in site.ts, the button
 * goes straight to the form. Until then it goes to /register, which explains when it opens.
 */
export function registrationCta(
  form: RegistrationForm,
  links: RegistrationFormLinks = liveFormLinks(),
  closed: boolean = registrationClosed(form),
): RegistrationCta {
  if (form === 'later') {
    return {
      href: withBase('/register'),
      label: 'Registration opens later',
      external: false,
      isOpen: false,
    };
  }
  if (closed) {
    return {
      href: withBase('/register'),
      label: 'Registration closed',
      external: false,
      isOpen: false,
    };
  }
  const url = registrationFormUrl(form, links);
  if (url) {
    return { href: url, label: 'Register now', external: true, isOpen: true };
  }
  return {
    href: withBase('/register'),
    label: `Registration opens ${registrationOpensLabel()}`,
    external: false,
    isOpen: false,
  };
}

/** A program marked "upcoming" shows as open once its form link is added. */
export function effectiveRegistrationStatus(
  status: RegistrationStatus,
  form: RegistrationForm,
  links: RegistrationFormLinks = liveFormLinks(),
): RegistrationStatus {
  return status === 'upcoming' && registrationFormUrl(form, links) ? 'open' : status;
}

// ---------------------------------------------------------------------------------------------
// Every state a date-dependent part can be in, with the days it applies to (see dateWindows.ts).
// Pages render all of them, so the browser can switch on the day without a rebuild.

type FormDates = {
  links?: RegistrationFormLinks;
  opensDate?: string;
  closesDates?: RegistrationFormLinks;
};

function formDates({
  links = siteConfig.registration.forms,
  opensDate = siteConfig.registration.opensDate,
  closesDates = siteConfig.registration.closesDates,
}: FormDates = {}) {
  return { links, opensDate, closesDates };
}

/** The days a form takes sign-ups, or NEVER if it has no link. */
export function registrationOpenWindow(form: RegistrationForm, dates: FormDates = {}): DateWindow {
  const { links, opensDate, closesDates } = formDates(dates);
  if (form === 'later' || !links[form].trim()) return NEVER;
  return { from: opensDate, until: closesDates[form] || undefined };
}

/** A program's Register button in each state: before it opens, open, and closed. */
export function registrationCtaStates(
  form: RegistrationForm,
  dates: FormDates = {},
): Timed<RegistrationCta>[] {
  const { links, opensDate, closesDates } = formDates(dates);
  if (form === 'later') return [{ value: registrationCta('later'), window: {} }];

  const closes = closesDates[form];
  const url = links[form].trim();
  const states: Timed<RegistrationCta>[] = [];
  const notYet = registrationCta(form, { ...links, [form]: '' }, false);
  if (url) {
    states.push({ value: notYet, window: { until: addDays(opensDate, -1) } });
    states.push({
      value: registrationCta(form, links, false),
      window: { from: opensDate, until: closes || undefined },
    });
  } else {
    states.push({ value: notYet, window: { until: closes || undefined } });
  }
  if (closes) {
    states.push({
      value: registrationCta(form, links, true),
      window: { from: addDays(closes, 1) },
    });
  }
  return states;
}

/** A program's status badge in each state. "Upcoming" turns "open" on opensDate, then "closed". */
export function registrationStatusStates(
  status: RegistrationStatus,
  form: RegistrationForm,
  dates: FormDates = {},
): Timed<RegistrationStatus>[] {
  const open = registrationOpenWindow(form, dates);
  if (status !== 'upcoming' || open === NEVER || !open.from) return [{ value: status, window: {} }];
  const states: Timed<RegistrationStatus>[] = [
    { value: 'upcoming', window: { until: addDays(open.from, -1) } },
    { value: 'open', window: open },
  ];
  if (open.until) states.push({ value: 'closed', window: { from: addDays(open.until, 1) } });
  return states;
}

/** The days when at least one program's form takes sign-ups, or NEVER. */
export function anyRegistrationOpenWindow(dates: FormDates = {}): DateWindow {
  const { links } = formDates(dates);
  const windows = (Object.keys(links) as (keyof RegistrationFormLinks)[])
    .map((form) => registrationOpenWindow(form, dates))
    .filter((window) => window !== NEVER);
  if (windows.length === 0) return NEVER;
  const from = windows.map((w) => w.from ?? '').sort()[0];
  const until = windows.some((w) => !w.until)
    ? undefined
    : windows.map((w) => w.until ?? '').sort()[windows.length - 1];
  return { from, until };
}

/** "Registration is open" in each state: before, during, and after the open window. */
export function anyRegistrationOpenStates(dates: FormDates = {}): Timed<boolean>[] {
  const open = anyRegistrationOpenWindow(dates);
  if (open === NEVER || !open.from) return [{ value: false, window: {} }];
  const states: Timed<boolean>[] = [
    { value: false, window: { until: addDays(open.from, -1) } },
    { value: true, window: open },
  ];
  if (open.until) states.push({ value: false, window: { from: addDays(open.until, 1) } });
  return states;
}

/** Whether a form has closed, in each state: before and after its close date. */
export function registrationClosedStates(
  form: RegistrationForm,
  closesDates: RegistrationFormLinks = siteConfig.registration.closesDates,
): Timed<boolean>[] {
  const closes = form === 'later' ? '' : closesDates[form];
  if (!closes) return [{ value: false, window: {} }];
  return [
    { value: false, window: { until: closes } },
    { value: true, window: { from: addDays(closes, 1) } },
  ];
}

/** Whether registration is open today (build time). */
export function pickRegistrationOpen(
  states: Timed<boolean>[] = anyRegistrationOpenStates(),
): boolean {
  return pickForToday(states);
}
