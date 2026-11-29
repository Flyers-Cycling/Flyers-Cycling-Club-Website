import { siteConfig } from '../data/site';
import { formatEventDate } from './dates';
import { todayInUtah } from './events';
import { isPlaceholderUrl } from './urls';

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
