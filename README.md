# Portfolio

Turborepo med pnpm workspaces. SvelteKit hämtar innehållet på servern från Payloads REST API. De två apparna körs separat och delar TypeScript-typer.

| Sökväg | Innehåll |
| --- | --- |
| `apps/web` | SvelteKit med portfolions befintliga rutter och Vercel-adapter |
| `apps/cms` | Payload med admin, REST API, PostgreSQL och bildbibliotek |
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

Sätt `PAYLOAD_SECRET` till ett slumpmässigt värde i `apps/cms/.env`. Ange en PostgreSQL-anslutning i `DATABASE_URL`. Exempelfilen matchar följande lokala instans.

```sh
docker run --name portfolio-postgres -d -p 127.0.0.1:5432:5432 \
  -e POSTGRES_USER=portfolio -e POSTGRES_PASSWORD=portfolio -e POSTGRES_DB=portfolio postgres:17
pnpm --filter @portfolio/cms db:migrate
```

Sätt `GITHUB_ACCESS_TOKEN` i webbappens miljö för GitHub-innehållet på `/repos`.

Kör `pnpm dev`, öppna `http://localhost:3001/admin` och skapa det första administratörskontot. Portfolion körs på `http://localhost:5173`. Profilen, Om-sidan och webbplatsbeskrivningen redigeras under Globals i Payload. Publicera projekt för att visa dem på portfolion.

`pnpm dev:web` och `pnpm dev:cms` startar apparna var för sig. `pnpm check-types` typkontrollerar båda apparna och `pnpm build` bygger dem. Efter en schemaändring uppdaterar `pnpm --filter @portfolio/cms generate` delade typer och Payloads import map.

## Import från Sanity

Exportera datasetet med Sanity CLI och packa upp arkivet. Ange katalogen som innehåller `data.ndjson` och `images/`.

```sh
SANITY_EXPORT_DIR=/absolut/sökväg/till/export pnpm --filter @portfolio/cms import:sanity
```

Importen läser publicerade projekt, erfarenheter, profil, Om-sida och webbplatsinställningar. Den kopplar in exporterade bilder och konverterar text, rubriker, citat och länkar från Portable Text till Lexical. Bildtexter, attribuering och fokuspunkt följer med. Anpassad beskärning från Sanity behöver återskapas manuellt.

Kör helst importen före redigering i Payload. Om den körs igen uppdateras importerade poster med samma Sanity-ID och bilder återanvänds. Globala dokument skrivs över av exportens motsvarande dokument.

## Vercel och Neon

1. Ändra Root Directory för det befintliga SvelteKit-projektet till `apps/web`. Skapa ett separat Next.js-projekt från samma repo med Root Directory `apps/cms`. Aktivera åtkomst till filer utanför Root Directory i båda projekten så att Vercel inkluderar workspace-paketen och rotens låsfil.
2. Skapa en Vercel Microfrontends-grupp med SvelteKit-projektet som standardprojekt och lägg till CMS-projektet. Nycklarna `portfolio-svelte` och `portfolio-cms` i [microfrontends.json](apps/web/microfrontends.json) ska matcha de faktiska projektnamnen i Vercel. Publicera standardprojektet när gruppen och båda projekten är klara.
3. Anslut Neon och en publik Vercel Blob-butik till CMS-projektet. Sätt `DATABASE_URL` till Neons poolade anslutningssträng och `PAYLOAD_SECRET` till ett slumpmässigt värde. Blob-integrationen tillhandahåller `BLOB_READ_WRITE_TOKEN`. Använd separata Neon-grenar och Blob-butiker för förhandsvisningar som får skriva innehåll.
4. Sätt webbprojektets `PAYLOAD_URL` till webbplatsens publika HTTPS-origin, till exempel `https://portfolio.example`. För en preview kan du ange origin för motsvarande preview eller staging-miljö. Backend-anropet behöver kunna nå REST API:t från servern. Migrera databasen, skapa det första administratörskontot och importera innehållet innan du flyttar produktionstrafiken.

Vercel routar `/admin`, `/api/payload/*` och `/portfolio-cms-assets/*` till CMS-projektet. Payloads Next.js-konfiguration sätter prefixet för JavaScript och CSS. SvelteKit äger övriga rutter, inklusive `/api/profile` och `/api/github/*`. PostgreSQL lagrar innehåll och metadata. Blob lagrar bildfiler och tar emot direkta uppladdningar från admin.

Lokalt kan du testa samma routing genom att köra `pnpm dev` och starta proxyn i en andra terminal.

```sh
pnpm --filter @portfolio/cms exec microfrontends proxy ../web/microfrontends.json \
  --local-apps portfolio-svelte portfolio-cms
```

Öppna `http://localhost:3024/admin`.

## Databasmigreringar

Payloads inbyggda CLI hanterar schemamigreringarna i `apps/cms/src/migrations`. Kör dessa från repots rot.

```sh
pnpm --filter @portfolio/cms db:migrate:create add-field
pnpm --filter @portfolio/cms db:migrate:status
pnpm --filter @portfolio/cms db:migrate
```

Versionshantera de genererade migreringarna. Kör `db:migrate` en gång per målmiljö före driftsättning av kod som behöver det nya schemat. För Neon kan du sätta `DATABASE_URL` till målgrenens direkta anslutningssträng för migreringskommandot. Appen på Vercel kan fortsätta använda den poolade adressen.

Sanity-importen är ett separat steg som flyttar innehåll. En eventuell lokal SQLite-fil från den första prototypen kopieras inte till Neon. Kör Sanity-importen mot Postgres med Blob-token om det importerade innehållet ska användas på Vercel.
