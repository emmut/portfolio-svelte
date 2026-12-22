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

Sätt `PAYLOAD_SECRET` till ett slumpmässigt värde i `apps/cms/.env`. Ange en PostgreSQL-anslutning i `DATABASE_URL`. Sätt också `BOOTSTRAP_ADMIN_EMAIL` och `BOOTSTRAP_ADMIN_PASSWORD` i den lokala env-filen inför första körningen av `db:setup`. Databasadressen i exempelfilen matchar följande lokala instans.

```sh
docker run --name portfolio-postgres -d -p 127.0.0.1:5432:5432 \
  -e POSTGRES_USER=portfolio -e POSTGRES_PASSWORD=portfolio -e POSTGRES_DB=portfolio postgres:17
pnpm --filter @portfolio/cms db:setup
```

Sätt `GITHUB_ACCESS_TOKEN` i webbappens miljö för GitHub-innehållet på `/repos`.

Kör `pnpm dev`, öppna `http://localhost:3001/admin` och logga in med kontot från `db:setup`. Portfolion körs på `http://localhost:5173`. Profilen, Om-sidan och webbplatsbeskrivningen redigeras under Globals i Payload. Publicera projekt för att visa dem på portfolion.

`pnpm dev:web` och `pnpm dev:cms` startar apparna var för sig. `pnpm check-types` typkontrollerar båda apparna och `pnpm build` bygger dem. Efter en schemaändring uppdaterar `pnpm --filter @portfolio/cms generate` delade typer och Payloads import map.

## Import från Sanity

Exportera datasetet med Sanity CLI och packa upp arkivet. Ange katalogen som innehåller `data.ndjson` och `images/`.

```sh
SANITY_EXPORT_DIR=/absolut/sökväg/till/export pnpm --filter @portfolio/cms import:sanity
```

Importen läser publicerade projekt, erfarenheter, profil, Om-sida och webbplatsinställningar. Den kopplar in exporterade bilder och konverterar text, rubriker, citat och länkar från Portable Text till Lexical. Bildtexter, attribuering och fokuspunkt följer med. Anpassad beskärning från Sanity behöver återskapas manuellt.

Kör helst importen före redigering i Payload. Om den körs igen uppdateras importerade poster med samma Sanity-ID och bilder återanvänds. Globala dokument skrivs över av exportens motsvarande dokument.

## Sjösättning från Sanity (tillfälligt)

Ta bort det här avsnittet när flytten är klar. Låt den befintliga portfolion läsa från Sanity tills CMS:et och innehållet har verifierats.

1. Skapa ett separat Next.js-projekt i Vercel från samma repo, med Root Directory `apps/cms`. Aktivera åtkomst till filer utanför Root Directory så att Vercel hittar workspace-paketen och rotens låsfil. Börja med en deployment från migreringsgrenen.
2. Anslut Neon och en publik Vercel Blob-butik till CMS-projektet. Välj samma region för Payloads Vercel-funktioner och Neon. Sätt `DATABASE_URL` till Neons poolade anslutningssträng och `PAYLOAD_SECRET` till ett slumpmässigt värde. Blob-integrationen tillhandahåller `BLOB_READ_WRITE_TOKEN`. Använd separata Neon-grenar och Blob-butiker för previews som får skriva innehåll.
3. Exportera Sanity-datasetet med bilder och packa upp arkivet. Sätt `DATABASE_URL`, `PAYLOAD_SECRET` och `BLOB_READ_WRITE_TOKEN` för målmiljön i din lokala `apps/cms/.env`. Lägg även in `BOOTSTRAP_ADMIN_EMAIL` och `BOOTSTRAP_ADMIN_PASSWORD` lokalt för engångskörningen. För CLI-kommandona kan du använda Neons direkta anslutningssträng. Kör från repots rot.

   ```sh
   pnpm --filter @portfolio/cms db:setup
   SANITY_EXPORT_DIR=/absolut/sökväg/till/export pnpm --filter @portfolio/cms import:sanity
   ```

4. Ta bort `BOOTSTRAP_ADMIN_EMAIL` och `BOOTSTRAP_ADMIN_PASSWORD` från den lokala env-filen när kontot är skapat. Öppna `/admin` på CMS-projektets egen deployment och logga in. Verifiera projekten, profilen, Om-sidan och bilderna. Prova även en bilduppladdning.
5. Ändra det befintliga webbprojektets Root Directory till `apps/web` vid produktionsbytet och aktivera åtkomst till workspace-filer. Sätt `PAYLOAD_URL` till portfolions publika HTTPS-origin. Skapa en Vercel Microfrontends-grupp med webbprojektet som standardprojekt och CMS-projektet som barn. Nycklarna `portfolio-svelte` och `portfolio-cms` i [microfrontends.json](apps/web/microfrontends.json) ska matcha projektnamnen i Vercel.
6. Publicera webbprojektet från migreringskoden. Kontrollera `/`, `/me`, en projektsida och `/admin` på den publika domänen. Logga in, skapa ett projektutkast och kontrollera att Live Preview visar ändringar medan den publika portfolion visar publicerat innehåll.

## Vercel och Neon

Vercel routar `/admin`, `/api/payload/*` och `/portfolio-cms-assets/*` till CMS-projektet. Payloads Next.js-konfiguration sätter prefixet för JavaScript och CSS. SvelteKit äger övriga rutter, inklusive `/api/profile` och `/api/github/*`. PostgreSQL lagrar innehåll och metadata. Blob lagrar bildfiler och tar emot direkta uppladdningar från admin.

Lokalt kan du testa samma routing genom att köra `pnpm dev` och starta proxyn i en andra terminal.

```sh
pnpm --filter @portfolio/cms exec microfrontends proxy ../web/microfrontends.json \
  --local-apps portfolio-svelte portfolio-cms
```

Öppna `http://localhost:3024/admin`.

## Redigera med Payload

Öppna `/admin` från portfolions domän. I **Projects** redigerar du titel, URL-slug, omslagsbild, kort sammanfattning och projekttext. Projekttexten stöder rubriker, listor, länkar och formatering i Lexical. Bildbiblioteket finns under **Media**.

Spara ett nytt projekt som utkast första gången. Öppna sedan **Live Preview** för att se utkastet i portfolions layout och växla mellan mobil- och skrivbordsbredd. Förhandsvisningen uppdateras efter autosparning. **Preview** öppnar utkastet i en egen flik. För att se ett utkast måste du vara inloggad i Payload på samma domän. Lokalt använder du proxyn på port 3024 för både `/admin` och förhandsvisningen. Ändringarna visas publikt när du väljer **Publish**.

Profilen, Om-sidan och webbplatsinställningarna redigeras under **Globals**. Erfarenheter redigeras i **Experience** och väljs sedan på Om-sidan. De här ändringarna visas på portfolion direkt när du sparar.

## Första administratören

`pnpm --filter @portfolio/cms db:setup` kör schemamigreringarna och skapar det första administratörskontot via Payloads lokala API. Förstaregistrering via webben är avstängd. Bootstrap-uppgifterna behövs bara där kommandot körs och ska inte läggas in i projektets Vercel-variabler.

Om databasen redan är migrerad kan du köra `pnpm --filter @portfolio/cms admin:bootstrap`. En omkörning med samma e-postadress lämnar det befintliga lösenordet orört. Ytterligare konton skapas av en inloggad administratör.

## Databasmigreringar

Payloads inbyggda CLI hanterar schemamigreringarna i `apps/cms/src/migrations`. Kör dessa från repots rot.

```sh
pnpm --filter @portfolio/cms db:migrate:create add-field
pnpm --filter @portfolio/cms db:migrate:status
pnpm --filter @portfolio/cms db:migrate
```

Versionshantera de genererade migreringarna. Kör `db:migrate` en gång per målmiljö före driftsättning av kod som behöver det nya schemat. För Neon kan du sätta `DATABASE_URL` till målgrenens direkta anslutningssträng för migreringskommandot. Appen på Vercel kan fortsätta använda den poolade adressen.

Sanity-importen är ett separat steg som flyttar innehåll. En eventuell lokal SQLite-fil från den första prototypen kopieras inte till Neon. Kör Sanity-importen mot Postgres med Blob-token om det importerade innehållet ska användas på Vercel.
