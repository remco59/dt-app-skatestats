# syntax=docker/dockerfile:1
# SkateStats: bouwt de Nuxt-app en draait hem op poort 3000. De database staat in /app/data (volume).

FROM node:24-alpine AS build
WORKDIR /app
# better-sqlite3 heeft een gecompileerde module; deze tools zijn nodig als er geen kant-en-klare is.
RUN apk add --no-cache python3 make g++
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 NUXT_DATABASE_PAD=/app/data/skatestats.db
COPY --from=build /app/.output ./.output
COPY --from=build /app/server/database/migraties ./server/database/migraties
RUN mkdir -p /app/data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/inloggen').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", ".output/server/index.mjs"]
