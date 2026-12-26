# 10hika

[Visit 10hika](https://10hika.vercel.app) · [Discover songs](https://10hika.vercel.app/discover) · [Read the journal](https://10hika.vercel.app/journal)

10hika is an independent Japanese music journal. Each song comes with a personal listening note, a sky illustration, and a link to the track on YouTube or Spotify.

Start with [Golden Hour](https://10hika.vercel.app/sky/golden-hour) for the walk home, or explore [Midnight](https://10hika.vercel.app/sky/midnight) for the last train. Each sky opens a different selection from the collection.

![A coastal train at golden hour](public/sky-golden-hour.jpg)

## Explore the collection

- **Discover** searches Japanese titles, romaji, artists, and albums. Combine sky, mood, and genre filters, then share the results by copying the URL.
- **Sky Explorer** groups songs by Dawn, Blue Sky, Golden Hour, Twilight, and Midnight.
- **Journal** pairs short personal essays with the songs that inspired them.
- **Artists and albums** connect each recommendation to other published tracks in the collection.

## Run locally

Use Node.js 24.24 or a newer 24.x release, npm, and Docker Compose. The site runs on Next.js and React with TypeScript. Payload CMS powers the editorial Studio, and PostgreSQL stores the catalog.

```sh
git clone https://github.com/AedilAnsyah/10hika.git
cd 10hika
npm ci
```

Copy `.env.example` to `.env`. Generate two independent values by running the following command twice.

```sh
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Use the first value for `POSTGRES_PASSWORD` and the second for `PAYLOAD_SECRET`. Replace `PASSWORD` in the following local connection string with the first value.

```dotenv
DATABASE_URI=postgresql://tenhika:PASSWORD@127.0.0.1:55432/tenhika
NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000
```

```sh
docker compose up -d --wait
npm run db:migrate
npm run db:seed
npm run dev
```

Open [the local site](http://127.0.0.1:3000) and [Studio](http://127.0.0.1:3000/studio). Create your first Owner account while the server is bound to localhost. The seed command adds the five skies. To try five songs and three sample articles, run `npm run db:demo` in a separate terminal against a disposable local database.

## Publish a song

In Studio, create an artist under **Pustaka**, then choose **Tambah lagu**. Add the track link, title, slug, artist, sky, and a listening note. Save a draft to preview the page. Publishing makes the song visible in the catalog and its related pages.

Studio uses Indonesian labels. The public site uses English and preserves Japanese titles. Audio plays on the linked music service.

## Development checks

```sh
npm run lint
npm run typecheck
npm run build
```

GitHub Actions also tests the editorial workflow against a temporary PostgreSQL database, including draft access, image uploads, publishing, and unpublishing.

## Hosting

The live site uses Vercel and Supabase Postgres. Keep database credentials, `PAYLOAD_SECRET`, and `OWNER_SETUP_CODE` in server-side environment variables. Set `HOSTED_CMS=true` for database-backed WebP uploads and protected first-account registration. Remove the setup code after creating the Owner account and redeploy.

The checked-in SQL migrations target the local PostgreSQL `public` schema. For a private schema, adapt the schema references and permissions before applying migrations, then set `CMS_SCHEMA` to match. Configure an email provider before relying on password recovery.
