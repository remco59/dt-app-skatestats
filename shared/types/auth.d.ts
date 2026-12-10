import type { Rol } from '../utils/rollen'

declare module '#auth-utils' {
  interface User {
    id: number
    voornaam: string
    rollen: Rol[]
    rol: Rol // de rol waarin je nu werkt (K44)
  }
  interface SecureSessionData {
    versie: string // verandert bij een nieuw wachtwoord, zodat oude sessies vervallen
  }
}

export {}
