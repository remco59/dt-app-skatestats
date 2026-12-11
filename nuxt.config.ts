export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  telemetry: false,
  modules: ['nuxt-auth-utils'],
  css: ['@fontsource-variable/archivo/wdth.css', '~/assets/css/main.css'],
  app: { head: { htmlAttrs: { lang: 'nl' }, title: 'SkateStats', meta: [{ name: 'color-scheme', content: 'light dark' }] } },
  runtimeConfig: {
    databasePad: './data/skatestats.db', // NUXT_DATABASE_PAD
    siteUrl: 'http://localhost:3000', // NUXT_SITE_URL, voor de links in e-mails
    resendKey: '', // NUXT_RESEND_KEY; leeg = e-mails alleen in de logs
    mailVan: 'SkateStats <onboarding@resend.dev>', // NUXT_MAIL_VAN, afzender bij Resend
    // 14 dagen ingelogd; de versleuteling gebruikt NUXT_APP_SECRET uit .env.
    // NUXT_SESSION_COOKIE_SECURE=false alleen zonder https (thuisnetwerk), anders weigert de browser de cookie.
    session: { maxAge: 60 * 60 * 24 * 14, cookie: { secure: true } },
  },
  // Oude adressen van voor Instellingen (K64)
  routeRules: {
    '/mijn-trainers': { redirect: '/instellingen/trainers' },
    '/privacy': { redirect: '/instellingen/privacy' },
    '/ssr-profiel': { redirect: '/?koppelen=1' },
  },
  nitro: { externals: { external: ['better-sqlite3'] } },
})
