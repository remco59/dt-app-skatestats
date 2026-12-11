# SkateStats

App waarmee schaatsers en trainers resultaten, doelen en trainingen bijhouden. Proof of concept voor Digitale Technologie 1.

Gemaakt met Nuxt 4, TypeScript, Drizzle en SQLite.

## Starten

Nodig: Node 24.15 of nieuwer.

```
npm install
npm run dev
```

Open daarna http://localhost:3000. De database komt vanzelf in `data/`.

E-mails gaan via Resend als `NUXT_RESEND_KEY` in `.env` staat. Zonder sleutel worden ze niet verstuurd en staan de links in de terminal.

## Op de server (Docker)

1. Kopieer de app naar de server, zonder `node_modules`, `.nuxt`, `.output` en `data`.
2. Maak daar een `.env` volgens `.env.example`, met `NUXT_SITE_URL` en, zonder https, `NUXT_SESSION_COOKIE_SECURE=false`.
3. Start met `docker compose up -d --build`. De app luistert op poort 8093; de database staat in `./data`.

Voor gebruik buiten ontwikkeling: kopieer `.env.example` naar `.env` en vul `NUXT_APP_SECRET` in.

## Wat werkt

- Account maken met één of meer rollen, e-mailadres bevestigen, in- en uitloggen, wachtwoord herstellen
- Van rol wisselen en een rol toevoegen
- Als schaatser je SSR-profiel koppelen; resultaten worden elk uur opgehaald
- Dashboard van de schaatser
- Wedstrijden: inplannen, zelf een resultaat invoeren, tussentijden en verval, en resultaten aan een geplande wedstrijd koppelen
- Tussentijden worden automatisch aangevuld uit de uitslag-Excel van het KNSB-systeem (zie hieronder); eigen ingevulde tijden blijven altijd staan
- Trainers: schaatsers uitnodigen met een link of QR-code, meekijken, en trainingen en wedstrijden inplannen
- Openbaar profiel per schaatser (/s/naam-nummer), zoeken zonder account, privacy-instellingen
- Supporters: favorieten volgen en hun wedstrijden bekijken
- Trainingen per week: maken, herhalen, afvinken, en templates
- Hulppagina per rol (korte versie van de handleiding in docs/)
- Doelen per afstand, met een realistische tijd (een eigen, niet gevalideerde schatting)

Testen: `npm test`.

Wedstrijdresultaten komen van [SpeedskatingResults.com](https://speedskatingresults.com).

## Tussentijden uit het KNSB-systeem

Na elke SSR-ronde (elk uur) en na het koppelen van een profiel zoekt de app naar ontbrekende tussentijden (`server/utils/tussentijden.ts`):

1. De wedstrijdlijst komt van `https://inschrijven.schaatsen.nl/api/competitions`. Alleen lange baan met definitieve uitslag; de lijst gaat terug tot juni 2026.
2. Per wedstrijd waarin een rit zonder tussentijden valt, wordt de uitslag-Excel opgehaald: `https://emandovantage.com/api/competitions/{id}/reports/Results/5`. De rituitslag-bladen bevatten de passages per schaatser.
3. Een rit wordt alleen aangevuld bij precies één treffer op naam, afstand, eindtijd en meetpunten (ADR-015). Eigen tijden worden nooit overschreven.

Deze endpoints zijn niet gedocumenteerd en er zijn geen gebruiksvoorwaarden gevonden. Vraag toestemming aan KNSB/Emando voordat dit buiten de eigen proef wordt gebruikt. Mislukt het ophalen, dan blijft de handmatige invoer werken.
