import { and, eq } from 'drizzle-orm'
import { volgt } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const g = await vereisRol(event, 'supporter')
  useDb().delete(volgt).where(and(eq(volgt.volgerId, g.id), eq(volgt.schaatserId, Number(getRouterParam(event, 'id'))))).run()
  return { ok: true }
})
