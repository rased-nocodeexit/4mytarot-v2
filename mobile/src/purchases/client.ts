/**
 * In-app purchases through RevenueCat (react-native-purchases). RevenueCat's app user id is
 * our account id (`Purchases.logIn(user.id)`), so its webhook grants premium to that account
 * on the server (docs/app/API.md). Off unless the platform's public SDK key is set
 * (EXPO_PUBLIC_REVENUECAT_IOS_KEY / _ANDROID_KEY); the browser preview uses a made-up
 * offering (PAYWALL_PREVIEW) and never talks to a store.
 */
import { Linking, Platform } from 'react-native';

import { PAYWALL_PREVIEW, REVENUECAT_API_KEY } from '@/config';

import { isCancelled, plansFrom, type PackageLike, type Plan } from './plans';

export interface PurchasesClient {
  /** Plans of the current offering (empty when the store has none for this device). */
  plans(): Promise<Plan[]>;
  /** 'purchased' when the store confirmed it; 'cancelled' when the user closed the sheet. */
  buy(planId: string): Promise<'purchased' | 'cancelled'>;
  /** True when the store knows an active subscription of this store account. */
  restore(): Promise<boolean>;
  /** The store's subscription settings (cancel, change plan). */
  manage(): Promise<void>;
  /** Links purchases to our account (null: signed out). */
  identify(userId: string | null): Promise<void>;
}

type Sdk = typeof import('react-native-purchases').default;

let sdk: Promise<Sdk> | null = null;
let currentUser: string | null = null;
let packages = new Map<string, unknown>();

/** Configures the SDK once, with the account id when signed in (no anonymous purchases are linked later). */
function load(userId: string | null): Promise<Sdk> {
  if (!sdk) {
    sdk = import('react-native-purchases').then((m) => {
      const Purchases = m.default;
      Purchases.configure({ apiKey: REVENUECAT_API_KEY as string, appUserID: userId });
      currentUser = userId;
      return Purchases;
    });
    sdk.catch(() => {
      sdk = null;
    });
  }
  return sdk;
}

const storeSubscriptionsUrl = () =>
  Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions';

const nativeClient: PurchasesClient = {
  async plans() {
    const Purchases = await load(currentUser);
    const offerings = await Purchases.getOfferings();
    const available = offerings.current?.availablePackages ?? [];
    packages = new Map(available.map((p) => [p.identifier, p]));
    return plansFrom(available as unknown as PackageLike[]);
  },
  async buy(planId) {
    const Purchases = await load(currentUser);
    const pkg = packages.get(planId);
    if (!pkg) throw new Error('unknown_plan');
    try {
      await Purchases.purchasePackage(pkg as Parameters<Sdk['purchasePackage']>[0]);
      return 'purchased';
    } catch (e) {
      if (isCancelled(e)) return 'cancelled';
      throw e;
    }
  },
  async restore() {
    const Purchases = await load(currentUser);
    const info = await Purchases.restorePurchases();
    return Object.keys(info.entitlements.active).length > 0 || info.activeSubscriptions.length > 0;
  },
  async manage() {
    try {
      const Purchases = await load(currentUser);
      await Purchases.showManageSubscriptions();
    } catch {
      await Linking.openURL(storeSubscriptionsUrl());
    }
  },
  async identify(userId) {
    if (!sdk) {
      // Not configured yet: the first use configures with this id.
      currentUser = userId;
      if (userId) await load(userId);
      return;
    }
    const Purchases = await sdk;
    if (userId === currentUser) return;
    if (userId) await Purchases.logIn(userId);
    else if (!(await Purchases.isAnonymous())) await Purchases.logOut();
    currentUser = userId;
  },
};

/** Browser preview: a fixed offering, a purchase that "succeeds" without a store. */
const previewClient: PurchasesClient = {
  async plans() {
    return plansFrom([
      {
        identifier: '$rc_annual',
        packageType: 'ANNUAL',
        product: {
          identifier: 'premium_yearly',
          priceString: '59,99 €',
          pricePerMonthString: '5,00 €',
          subscriptionPeriod: 'P1Y',
          introPrice: { price: 0, priceString: '0,00 €', periodUnit: 'WEEK', periodNumberOfUnits: 1, cycles: 1 },
        },
      },
      { identifier: '$rc_monthly', packageType: 'MONTHLY', product: { identifier: 'premium_monthly', priceString: '7,99 €', subscriptionPeriod: 'P1M' } },
    ]);
  },
  async buy() {
    return 'purchased';
  },
  async restore() {
    return false;
  },
  async manage() {},
  async identify() {},
};

const offClient: PurchasesClient = {
  async plans() {
    return [];
  },
  async buy() {
    return 'cancelled';
  },
  async restore() {
    return false;
  },
  async manage() {},
  async identify() {},
};

export const purchases: PurchasesClient = PAYWALL_PREVIEW ? previewClient : REVENUECAT_API_KEY && Platform.OS !== 'web' ? nativeClient : offClient;
