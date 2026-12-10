// Zonder account zie je alleen pagina's met `toegang: 'iedereen'` of `'uitgelogd'`.
// Dit is voor het gemak van de bezoeker; de beveiliging zelf zit in de server (vereisGebruiker).
declare module '#app' {
  interface PageMeta { toegang?: 'iedereen' | 'uitgelogd' }
}

export default defineNuxtRouteMiddleware((naar) => {
  const { loggedIn, user } = useUserSession()
  if (naar.meta.toegang === 'uitgelogd' && loggedIn.value) return navigateTo('/')
  if (!naar.meta.toegang && !loggedIn.value) return navigateTo('/inloggen')
  if (naar.path.startsWith('/trainer/') && user.value?.rol !== 'trainer') return navigateTo('/')
})
