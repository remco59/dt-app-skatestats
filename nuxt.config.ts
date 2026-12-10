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
    session: { maxAge: 60 * 60 * 24 * 14 }, // 14 dagen ingelogd; de versleuteling gebruikt NUXT_APP_SECRET uit .env
  },
  nitro: { externals: { external: ['better-sqlite3'] } },
})
