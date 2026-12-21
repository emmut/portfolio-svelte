# Portfolio

Turborepo med pnpm workspaces. SvelteKit hämtar innehållet på servern från Payloads REST API. De två apparna körs separat och delar TypeScript-typer.

| Sökväg | Innehåll |
| --- | --- |
| `apps/web` | SvelteKit med portfolions befintliga rutter och Vercel-adapter |
| `apps/cms` | Payload med admin, REST API, SQLite och bildbibliotek |
| `packages/config` | Gemensam TypeScript-konfiguration |
| `packages/content` | TypeScript-typer genererade från Payloads schema |

pnpm-workspacets kataloger samlar versionerna för TypeScript och Payload. Rotens Turbo-konfiguration beskriver uppgifterna. Varje app anger sina miljövariabler och byggresultat i sin egen `turbo.json`.

## Lokal utveckling

Använd Node.js 22 eller 24 och pnpm 10.15.1.

```sh
pnpm install --frozen-lockfile
cp apps/cms/.env.example apps/cms/.env
cp apps/web/.env.example apps/web/.env
```

Sätt `PAYLOAD_SECRET` till ett slumpmässigt värde i `apps/cms/.env`. Sätt `GITHUB_ACCESS_TOKEN` i webbappens miljö för GitHub-innehållet på `/repos`.

Kör `pnpm dev`, öppna `http://localhost:3001/admin` och skapa det första administratörskontot. Portfolion körs på `http://localhost:5173`. Profilen, Om-sidan och webbplatsbeskrivningen redigeras under Globals i Payload. Publicera projekt för att visa dem på portfolion.

`pnpm dev:web` och `pnpm dev:cms` startar apparna var för sig. `pnpm check-types` typkontrollerar båda apparna och `pnpm build` bygger dem. Efter en schemaändring uppdaterar `pnpm --filter @portfolio/cms generate` delade typer och Payloads import map.

## Import från Sanity

Exportera datasetet med Sanity CLI och packa upp arkivet. Ange katalogen som innehåller `data.ndjson` och `images/`.

```sh
SANITY_EXPORT_DIR=/absolut/sökväg/till/export pnpm --filter @portfolio/cms import:sanity
```

Importen läser publicerade projekt, erfarenheter, profil, Om-sida och webbplatsinställningar. Den kopplar in exporterade bilder och konverterar text, rubriker, citat och länkar från Portable Text till Lexical. Bildtexter, attribuering och fokuspunkt följer med. Anpassad beskärning från Sanity behöver återskapas manuellt.

Kör helst importen före redigering i Payload. Om den körs igen uppdateras importerade poster med samma Sanity-ID och bilder återanvänds. Globala dokument skrivs över av exportens motsvarande dokument.

## Produktion

Driftsätt webbappen och CMS:et separat. Sätt webbappens `PAYLOAD_URL` till CMS:ets HTTPS-adress, som även används för bildlänkar. Sätt CMS:ets `PAYLOAD_SECRET` och montera `PAYLOAD_DATA_DIR` på en beständig volym för databasen och uppladdningarna. Standardkonfigurationen använder en lokal SQLite-fil och är avsedd för en skrivande instans.

Kör `pnpm --filter @portfolio/cms exec payload migrate` med produktionsmiljöns variabler före start av en ny CMS-version. Skapa nya schemamigreringar med `pnpm --filter @portfolio/cms exec payload migrate:create`.
