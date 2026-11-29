import { describe, expect, it } from 'vitest';
import { kitBannerVisible, kitStoreClosesLabel, kitStoreOpen } from '../../src/lib/kitStore';

const store = { url: 'https://example.org/flyers-kits', closesDate: '2026-12-15' };

describe('kitStoreOpen', () => {
  it('is open through the close date and closed the day after', () => {
    expect(kitStoreOpen('2026-11-29', store)).toBe(true);
    expect(kitStoreOpen('2026-12-15', store)).toBe(true);
    expect(kitStoreOpen('2026-12-16', store)).toBe(false);
  });

  it('stays closed without a real store link', () => {
    expect(kitStoreOpen('2026-11-29', { ...store, url: '' })).toBe(false);
    expect(kitStoreOpen('2026-11-29', { ...store, url: 'https://example.org/' })).toBe(false);
  });

  it('stays open with no close date', () => {
    expect(kitStoreOpen('2027-06-01', { ...store, closesDate: '' })).toBe(true);
  });
});

describe('kitBannerVisible', () => {
  const withBanner = { ...store, homeBannerStartsDate: '2026-12-01' };

  it('waits for the banner start date and hides after the close date', () => {
    expect(kitBannerVisible('2026-11-30', withBanner)).toBe(false);
    expect(kitBannerVisible('2026-12-01', withBanner)).toBe(true);
    expect(kitBannerVisible('2026-12-15', withBanner)).toBe(true);
    expect(kitBannerVisible('2026-12-16', withBanner)).toBe(false);
  });
});

describe('kitStoreClosesLabel', () => {
  it('drops the year', () => {
    expect(kitStoreClosesLabel('2026-12-15')).toBe('Tue, Dec 15');
    expect(kitStoreClosesLabel('')).toBe('');
  });
});
