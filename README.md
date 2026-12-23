# Portfolio

Turborepo med pnpm workspaces. Portfolion på `emmut.space` hämtar sitt CMS-innehåll på servern från Payloads REST API. De två apparna körs separat och delar TypeScript-typer.

| Sökväg | Innehåll |
| --- | --- |
| `apps/web` | SvelteKit med portfolions befintliga rutter och Vercel-adapter |
| `apps/cms` | Payload med admin, REST API, PostgreSQL och bildbibliotek |
| `packages/config` | Gemensam TypeScript-konfiguration |
| `packages/content` | TypeScript-typer genererade från Payloads schema |

pnpm-workspacets kataloger samlar versionerna för TypeScript och Payload. Rotens Turbo-konfiguration beskriver uppgifterna. Varje app anger sina miljövariabler och byggresultat i sin egen `turbo.json`.

## Lokal utveckling

Använd Node.js 26.15.1 enligt `.nvmrc` och pnpm 12.30.1.

```sh
pnpm install --frozen-lockfile
cp apps/cms/.env.example apps/cms/.env
cp apps/web/.env.example apps/web/.env
```

Sätt `PAYLOAD_SECRET` till ett slumpmässigt värde i `apps/cms/.env`. Ange en PostgreSQL-anslutning i `DATABASE_URL`. Databasadressen i exempelfilen matchar följande lokala instans.

```sh
docker run --name portfolio-postgres -d -p 127.0.0.1:5432:5432 \
  -e POSTGRES_USER=portfolio -e POSTGRES_PASSWORD=portfolio -e POSTGRES_DB=portfolio postgres:17
```

[Följ stegen för den första administratören](#första-administratören) för att migrera databasen och skapa kontot.

Sätt `GITHUB_ACCESS_TOKEN` i webbappens miljö för GitHub-innehållet på `/repos`.

Kör `pnpm dev`, öppna `http://localhost:5173/admin` och logga in med kontot från `db:setup`. Portfolion körs på `http://localhost:5173`. Profilen, Om-sidan och webbplatsbeskrivningen redigeras under Globals i Payload. Publicera projekt för att visa dem på portfolion.

`pnpm dev:web` och `pnpm dev:cms` startar apparna var för sig. `pnpm check-types` typkontrollerar båda apparna och `pnpm build` bygger dem. Webbappen använder Vite Plus med Oxlint och Oxfmt. Kör `pnpm --filter @portfolio/web lint` för webbappens kontroller. Efter en schemaändring uppdaterar `pnpm --filter @portfolio/cms generate` delade typer och Payloads import map.

## Vercel och Neon

Webbappen och CMS:et körs som separata Vercel-projekt med `apps/web` respektive `apps/cms` som Root Directory. Webbappen använder `PAYLOAD_URL=https://cms.emmut.space` för sina anrop till Payload.

Vercels [rewrites](apps/web/vercel.json) skickar `/admin`, `/api/payload/*` och `/_next/*` till CMS-projektets produktionsdomän `cms.emmut.space`. SvelteKit äger övriga rutter, inklusive `/api/profile` och `/api/github/*`. Neon lagrar innehåll och metadata i PostgreSQL. Vercel Blob lagrar bildfiler och tar emot direkta uppladdningar från admin.

Lägg till `cms.emmut.space` under **Domains** i CMS-projektet och använd DNS-posten som Vercel visar. CMS:ets produktionsdomän behöver vara åtkomlig för anrop från Vercels rewrites. Payloads inloggning skyddar admin och utkast.

Lokalt använder Vite samma rutter för att vidarebefordra till CMS:et på port 3001. Kör `pnpm dev` och öppna `http://localhost:5173/admin`.

## Redigera med Payload

Öppna `/admin` från portfolions domän. I **Projects** redigerar du titel, URL-slug, omslagsbild, kort sammanfattning och projekttext. Projekttexten stöder rubriker, listor, länkar och formatering i Lexical. Bildbiblioteket finns under **Media**.

Spara ett nytt projekt som utkast första gången. Öppna sedan **Live Preview** för att se utkastet i portfolions layout och växla mellan mobil- och skrivbordsbredd. Förhandsvisningen uppdateras efter autosparning. **Preview** öppnar utkastet i en egen flik. För att se ett utkast måste du vara inloggad i Payload på samma domän. Lokalt använder du port 5173 för både `/admin` och förhandsvisningen. Ändringarna visas publikt när du väljer **Publish**.

Profilen, Om-sidan och webbplatsinställningarna redigeras under **Globals**. Erfarenheter redigeras i **Experience** och väljs sedan på Om-sidan. De här ändringarna visas på portfolion direkt när du sparar.

## Första administratören

Kopiera exempelfilen från repots rot.

```sh
cp apps/cms/.env.bootstrap.example apps/cms/.env.bootstrap
```

Fyll i `BOOTSTRAP_ADMIN_EMAIL` och `BOOTSTRAP_ADMIN_PASSWORD` i `apps/cms/.env.bootstrap`. Git ignorerar filen. Payload läser databasanslutningen och sina vanliga inställningar från `apps/cms/.env`.

```sh
pnpm --filter @portfolio/cms db:setup
```

`db:setup` migrerar databasen och skapar det första administratörskontot via Payloads lokala API. Om databasen redan är migrerad kan du köra `pnpm --filter @portfolio/cms admin:bootstrap`. Kommandot läser `.env.bootstrap` med Nodes `--env-file`. För en fil på annan plats kan du ange sökvägen själv.

```sh
pnpm --filter @portfolio/cms exec node --env-file=/absolut/sökväg/till/bootstrap.env \
  ./node_modules/payload/bin.js run src/bootstrap-admin.ts
```

En omkörning med samma e-postadress lämnar det befintliga lösenordet orört.

Förstaregistrering via webben är avstängd. Ta bort `apps/cms/.env.bootstrap` efter engångskörningen. Ytterligare konton skapas av en inloggad administratör.

## Databasmigreringar

Payloads inbyggda CLI hanterar schemamigreringarna i `apps/cms/src/migrations`. Kör dessa från repots rot.

```sh
pnpm --filter @portfolio/cms db:migrate:create add-field
pnpm --filter @portfolio/cms db:migrate:status
pnpm --filter @portfolio/cms db:migrate
```

Versionshantera de genererade migreringarna. GitHub Actions testar dem mot en ny PostgreSQL-databas för varje PR och push till `main`.

### Kör migreringen i Vercel

1. Driftsätt CMS-versionen som har slutat använda de gamla importkolumnerna med det vanliga `turbo build`-kommandot.
2. När versionen är aktiv på `cms.emmut.space`, sätt **Build Command** till `turbo run db:migrate:vercel --filter=@portfolio/cms` i Vercel-projektet för `apps/cms` och driftsätt om samma commit i **Production**. Turbo kör det vanliga bygget först och sedan migreringen utan cache. Migreringen använder projektets befintliga `DATABASE_URL` och kontrollerar att produktionsdomänen redan kör samma commit.
3. Återställ projektets vanliga **Build Command** efter körningen.

Om ny CMS-kod kräver en ny kolumn för att fungera, lägg till kolumnen i en tidigare driftsättning och börja använda den i nästa.
