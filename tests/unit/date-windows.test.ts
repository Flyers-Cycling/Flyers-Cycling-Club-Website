import { describe, expect, it } from 'vitest';
import {
  addDays,
  applyDateWindows,
  inWindow,
  NEVER,
  pickForToday,
} from '../../src/lib/dateWindows';
import { kitBannerWindow, kitStoreOpenStates } from '../../src/lib/kitStore';
import {
  anyRegistrationOpenStates,
  registrationClosedStates,
  registrationCtaStates,
  registrationStatusStates,
} from '../../src/lib/registration';

const dates = {
  links: { xc: 'https://example.org/xc', enduro: 'https://example.org/enduro' },
  opensDate: '2026-12-01',
  closesDates: { xc: '2026-12-15', enduro: '' },
};

describe('date windows', () => {
  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-01', -1)).toBe('2026-11-30');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('treats both ends as inclusive and NEVER as never', () => {
    const w = { from: '2026-12-01', until: '2026-12-15' };
    expect(inWindow(w, '2026-11-30')).toBe(false);
    expect(inWindow(w, '2026-12-01')).toBe(true);
    expect(inWindow(w, '2026-12-15')).toBe(true);
    expect(inWindow(w, '2026-12-16')).toBe(false);
    expect(inWindow(NEVER, '2026-12-01')).toBe(false);
  });
});

describe('registration states', () => {
  const xcLabel = (today: string) => pickForToday(registrationCtaStates('xc', dates), today).label;

  it('switches the Flyers XC button on Dec 1 and off after Dec 15', () => {
    expect(xcLabel('2026-11-30')).toBe('Registration opens Tue, Dec 1');
    expect(xcLabel('2026-12-01')).toBe('Register now');
    expect(xcLabel('2026-12-15')).toBe('Register now');
    expect(xcLabel('2026-12-16')).toBe('Registration closed');
  });

  it('keeps the Enduro/Gravity button open with no close date', () => {
    const states = registrationCtaStates('enduro', dates);
    expect(pickForToday(states, '2027-03-01').href).toBe('https://example.org/enduro');
  });

  it('has one state for each day, with no gaps or overlaps', () => {
    for (const day of ['2026-11-30', '2026-12-01', '2026-12-15', '2026-12-16']) {
      const showing = registrationCtaStates('xc', dates).filter((s) => inWindow(s.window, day));
      expect(showing).toHaveLength(1);
    }
  });

  it('moves the badge from opening soon to open to closed', () => {
    const states = registrationStatusStates('upcoming', 'xc', dates);
    expect(pickForToday(states, '2026-11-30')).toBe('upcoming');
    expect(pickForToday(states, '2026-12-01')).toBe('open');
    expect(pickForToday(states, '2026-12-16')).toBe('closed');
  });

  it('says registration is open while any form is', () => {
    const states = anyRegistrationOpenStates(dates);
    expect(pickForToday(states, '2026-11-30')).toBe(false);
    expect(pickForToday(states, '2026-12-20')).toBe(true);
  });

  it('flips the XC closes/closed sentence after Dec 15', () => {
    const states = registrationClosedStates('xc', dates.closesDates);
    expect(pickForToday(states, '2026-12-15')).toBe(false);
    expect(pickForToday(states, '2026-12-16')).toBe(true);
  });
});

describe('kit store states', () => {
  const store = {
    url: 'https://example.org/kit',
    closesDate: '2026-12-22',
    homeBannerStartsDate: '2026-12-01',
  };

  it('closes the day after the close date', () => {
    const states = kitStoreOpenStates(store);
    expect(pickForToday(states, '2026-12-22')).toBe(true);
    expect(pickForToday(states, '2026-12-23')).toBe(false);
  });

  it('shows the home banner from its start date to the close date', () => {
    expect(kitBannerWindow(store)).toEqual({ from: '2026-12-01', until: '2026-12-22' });
    expect(kitBannerWindow({ ...store, url: 'https://www.zeffy.com/' })).toBe(NEVER);
  });
});

describe('applyDateWindows', () => {
  it('hides and shows elements by their data-show-from/until days', () => {
    const els = [
      { dataset: { showUntil: '2026-11-30' }, hidden: false },
      { dataset: { showFrom: '2026-12-01' }, hidden: true },
    ];
    const root = { querySelectorAll: () => els } as unknown as ParentNode;
    applyDateWindows(root, '2026-12-01');
    expect(els.map((el) => el.hidden)).toEqual([true, false]);
  });
});
