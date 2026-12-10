export default defineEventHandler(async event => trainersVan(useDb(), (await vereisRol(event, 'schaatser')).id))
