import { siteConfig } from '../data/site';
import { formatEventDate } from './dates';
import { todayInUtah } from './events';
import { isPlaceholderUrl } from './urls';
import { addDays, NEVER, type DateWindow, type Timed } from './dateWindows';

type KitStore = { url: string; closesDate: string; homeBannerStartsDate?: string };

/** True while the Volt kit store has a real link and its close date hasn't passed (Utah time). */
export function kitStoreOpen(
  today: string = todayInUtah(),
  store: KitStore = siteConfig.integrations.voltKitStore,
): boolean {
  if (isPlaceholderUrl(store.url)) return false;
  return !store.closesDate || today <= store.closesDate;
}

/** True when the home page kit banner should show: the store is open and the banner start date has come. */
export function kitBannerVisible(
  today: string = todayInUtah(),
  store: KitStore = siteConfig.integrations.voltKitStore,
): boolean {
  if (!kitStoreOpen(today, store)) return false;
  return !store.homeBannerStartsDate || today >= store.homeBannerStartsDate;
}

/** "Tue, Dec 22": the last day to order, without the year, or '' if not set. */
export function kitStoreClosesLabel(
  closesDate: string = siteConfig.integrations.voltKitStore.closesDate,
): string {
  return closesDate ? formatEventDate(closesDate).replace(/, \d{4}$/, '') : '';
}

/** The days the kit store takes orders, or NEVER if it has no real link. */
export function kitStoreOpenWindow(
  store: KitStore = siteConfig.integrations.voltKitStore,
): DateWindow {
  if (isPlaceholderUrl(store.url)) return NEVER;
  return { until: store.closesDate || undefined };
}

/** Whether the kit store is open, in each state: before and after its close date. */
export function kitStoreOpenStates(
  store: KitStore = siteConfig.integrations.voltKitStore,
): Timed<boolean>[] {
  const open = kitStoreOpenWindow(store);
  if (open === NEVER) return [{ value: false, window: {} }];
  if (!open.until) return [{ value: true, window: {} }];
  return [
    { value: true, window: open },
    { value: false, window: { from: addDays(open.until, 1) } },
  ];
}

/** The days the home page kit banner shows, or NEVER. */
export function kitBannerWindow(
  store: KitStore = siteConfig.integrations.voltKitStore,
): DateWindow {
  const open = kitStoreOpenWindow(store);
  if (open === NEVER) return NEVER;
  return { from: store.homeBannerStartsDate || undefined, until: open.until };
}
