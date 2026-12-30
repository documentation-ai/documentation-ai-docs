/*
 * Cookie consent, and Google Tag Manager behind it (DAI-512).
 *
 * documentation.ai asks for consent with c15t, and serves the same banner as
 * one script at /api/c15t/c15t.js (both live in the documentation-ai-website
 * repo). The docs are on the same host, so a choice made on either side counts
 * on both, and the regional rules are the website's.
 *
 * Tag Manager carries Google Analytics, PostHog and RB2B, so it is loaded from
 * here and not from `integrations.gtm` in documentation.json, which loads it
 * without asking. If c15t cannot load, neither does Tag Manager.
 *
 * "Cookie settings" in the footer is a link to #c15t-preferences, which c15t
 * opens as its preferences dialog.
 *
 * Only on documentation.ai: previews have no /api/c15t, and should not be
 * counted in analytics.
 */
(() => {
  if (window.location.hostname !== 'documentation.ai' || window.__daiCookieConsent) return
  window.__daiCookieConsent = true

  const GTM_ID = 'GTM-NDB4L6DV'

  // Google reads consent commands only as an `arguments` object, not an array.
  function gtag() {
    window.dataLayer.push(arguments)
  }

  const toGoogleConsent = ({ measurement, marketing }) => {
    const state = (isAllowed) => (isAllowed ? 'granted' : 'denied')
    return {
      analytics_storage: state(measurement),
      ad_storage: state(marketing),
      ad_user_data: state(marketing),
      ad_personalization: state(marketing),
    }
  }

  const tagManager = {
    id: 'google-tag-manager',
    src: `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`,
    category: { or: ['measurement', 'marketing'] },
    onBeforeLoad: ({ consents }) => {
      window.dataLayer = window.dataLayer || []
      gtag('consent', 'default', toGoogleConsent(consents))
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
    },
    // The tags in Tag Manager that wait for consent fire again on this event.
    onConsentChange: ({ consents }) => {
      if (!window.dataLayer) return
      gtag('consent', 'update', toGoogleConsent(consents))
      window.dataLayer.push({ event: 'c15t_consent_updated' })
    },
  }

  // The banner is in a shadow root, which page CSS cannot reach but its
  // variables can. These follow styles/docs-theme, dark mode included. The dialog
  // sets c15t's own colours again on .c15t-theme-root.
  const css = `
    :host, .c15t-theme-root {
      --c15t-font-family: var(--da-sans);
      --c15t-primary: var(--heading);
      --c15t-primary-hover: var(--da-muted);
      --c15t-text-on-primary: var(--background);
      --c15t-surface: var(--background);
      --c15t-surface-hover: var(--da-card);
      --c15t-border: var(--border-muted);
      --c15t-border-hover: var(--da-nav);
      --c15t-text: var(--heading);
      --c15t-text-muted: var(--da-muted);
      --c15t-switch-track: var(--border-muted);
      --c15t-switch-track-active: var(--da-coral);
      --button-border-radius: 9999px;
    }
    /* Accept All, and the dialog's Save Settings: solid, as on the website. */
    button[data-variant="primary"][data-mode="stroke"]:not(.headless) {
      background-color: var(--heading);
      color: var(--background);
      box-shadow: none;
    }
    button[data-variant="primary"][data-mode="stroke"]:not(.headless):hover {
      background-color: var(--da-muted);
    }
    /* Above the "Ask a question" bar, where the banner would cover it. */
    @media (width < 1360px) {
      [data-testid="consent-banner-root"][data-position]:not(.headless) {
        padding-bottom: 100px;
      }
    }
  `

  window.c15t = window.c15t || []
  window.c15t.push([
    'config',
    {
      backendURL: '/api/c15t',
      consentCategories: ['necessary', 'measurement', 'marketing'],
      scripts: [tagManager],
      iframeBlocker: false,
      legalLinks: {
        privacyPolicy: { href: '/legal/privacy', label: 'Privacy Policy', target: '_self' },
      },
      presentation: { prompt: { primaryActions: ['accept', 'dismiss'] } },
      ui: {
        css,
        colorScheme: 'light',
        banner: { legalLinks: ['privacyPolicy'], hideBranding: true },
        dialog: { legalLinks: ['privacyPolicy'], hideBranding: true, showCloseButton: true },
      },
    },
  ])

  const script = document.createElement('script')
  script.src = '/api/c15t/c15t.js'
  script.async = true
  document.head.appendChild(script)
})()
