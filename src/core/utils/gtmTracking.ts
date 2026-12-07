// GTM DataLayer Tracking Utilities
// Push custom events to GTM for GA4 and other tags

type EventParams = Record<string, string | number | boolean | undefined>;

/**
 * Push a custom event to the GTM dataLayer
 */
export function trackEvent(eventName: string, params?: EventParams): void {
  if (typeof window === 'undefined' || !window.dataLayer) {
    console.warn('[GTM Tracking] dataLayer not available');
    return;
  }

  const eventData = {
    event: eventName,
    ...params,
  };

  window.dataLayer.push(eventData);
  
  // Debug logging in development or when debug mode is enabled
  if (import.meta.env.DEV || localStorage.getItem('gtm_debug_mode') === 'true') {
    console.log(`[GTM Event] ${eventName}`, params || {});
  }
}

// ============================================
// Tarot Reading Events
// ============================================

export function trackReadingStarted(topic: string, subtopic?: string): void {
  trackEvent('reading_started', {
    reading_topic: topic,
    reading_subtopic: subtopic,
  });
}

export function trackCardDrawn(cardName: string, position: number, isReversed: boolean): void {
  trackEvent('card_drawn', {
    card_name: cardName,
    card_position: position,
    card_reversed: isReversed,
  });
}

export function trackReadingCompleted(topic: string, cardCount: number, isPremium: boolean): void {
  trackEvent('reading_completed', {
    reading_topic: topic,
    card_count: cardCount,
    is_premium: isPremium,
  });
}

export function trackReadingSaved(readingId: string, topic: string): void {
  trackEvent('reading_saved', {
    reading_id: readingId,
    reading_topic: topic,
  });
}

export function trackPdfDownloaded(contentType: 'reading' | 'weekly_impulse' | 'monthly_message' | 'annual_reading'): void {
  trackEvent('pdf_downloaded', {
    content_type: contentType,
  });
}

// ============================================
// E-Commerce / Subscription Events
// ============================================

export function trackCheckoutStarted(planType: string, priceId: string, value: number): void {
  trackEvent('begin_checkout', {
    plan_type: planType,
    price_id: priceId,
    value: value,
    currency: 'EUR',
  });
}

export function trackPurchaseCompleted(
  transactionId: string, 
  planType: string, 
  value: number,
  isSubscription: boolean
): void {
  trackEvent('purchase', {
    transaction_id: transactionId,
    plan_type: planType,
    value: value,
    currency: 'EUR',
    is_subscription: isSubscription,
  });
}

export function trackSubscriptionCancelled(subscriptionId: string): void {
  trackEvent('subscription_cancelled', {
    subscription_id: subscriptionId,
  });
}

// ============================================
// User Engagement Events
// ============================================

export function trackSignUp(method: 'email' | 'google' | 'apple'): void {
  trackEvent('sign_up', {
    method: method,
  });
}

export function trackLogin(method: 'email' | 'google' | 'apple'): void {
  trackEvent('login', {
    method: method,
  });
}

export function trackNewsletterSignup(emailType: 'weekly_impulse' | 'monthly_message' | 'annual_reading'): void {
  trackEvent('newsletter_signup', {
    email_type: emailType,
  });
}

export function trackAstroProfileCompleted(sunSign: string, moonSign?: string): void {
  trackEvent('astro_profile_completed', {
    sun_sign: sunSign,
    moon_sign: moonSign,
  });
}

// ============================================
// Content Engagement Events
// ============================================

export function trackPageView(pagePath: string, pageTitle: string): void {
  trackEvent('page_view', {
    page_path: pagePath,
    page_title: pageTitle,
  });
}

export function trackGalleryCardViewed(cardName: string, cardCategory: string): void {
  trackEvent('gallery_card_viewed', {
    card_name: cardName,
    card_category: cardCategory,
  });
}

export function trackBlogArticleRead(articleSlug: string, category: string): void {
  trackEvent('article_read', {
    article_slug: articleSlug,
    article_category: category,
  });
}

export function trackDemoReadingViewed(): void {
  trackEvent('demo_reading_viewed');
}

// ============================================
// Premium Content Events
// ============================================

export function trackWeeklyImpulseViewed(weekStart: string): void {
  trackEvent('weekly_impulse_viewed', {
    week_start: weekStart,
  });
}

export function trackMonthlyMessageViewed(monthStart: string): void {
  trackEvent('monthly_message_viewed', {
    month_start: monthStart,
  });
}

export function trackAnnualReadingViewed(year: number): void {
  trackEvent('annual_reading_viewed', {
    year: year,
  });
}

// ============================================
// Error / Fallback Events
// ============================================

export function trackError(errorType: string, errorMessage: string, context?: string): void {
  trackEvent('error_occurred', {
    error_type: errorType,
    error_message: errorMessage,
    error_context: context,
  });
}

export function trackCheckoutFallback(reason: string): void {
  trackEvent('checkout_fallback', {
    fallback_reason: reason,
  });
}
