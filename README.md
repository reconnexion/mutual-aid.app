![](./frontend/public/logo192.png)

# L'Entraide

L'Entraide (Mutual Aid in English) is an app for classified ads that are only visible to people who are part of your trusted network. Contrary to most of sites of this kind which are very "business" oriented, the main intention of this site is to help each other. This does not prevent you from buying or selling, because for the moment we all need money to live.

All data are stored directly in users Pods. See the [ActivityPods](https://github.com/activitypods/activitypods) project for more information. The backend stores no data, only its key and the users who registered the app (in `data/`). It sends notifications when an ad is shared.

The app depends on features which are only available on the `next` branch of ActivityPods (`2.4.0-next.*` versions).

## Requirements

- Node 24 and Yarn 1
- Docker

## Run the Pod provider

```bash
docker compose up -d
```

The `docker-compose.yml` file runs the Pod provider from the `activitypods/backend:next` and `activitypods/frontend:next` images, with Oxigraph, Redis and Mailcatcher. The backend is available on http://localhost:3000 and the frontend on http://localhost:5000. The backend uses the host network, to reach the app on `localhost` (Linux only). The emails sent by the Pod provider can be read on http://localhost:1080.

## Run the app

```bash
cp .env.example .env
yarn install
yarn run dev
```

The app is available on http://localhost:4003. Always use this URL, not the Vite port: the backend serves the client ID (`/app.json`) and the frontend.

## Deploy with Docker

```bash
docker build -t lentraide \
  --build-arg PUBLIC_URL=https://lentraide.app \
  --build-arg VITE_POD_PROVIDER_URL=https://mypod.store \
  --build-arg VITE_MAPBOX_ACCESS_TOKEN=... \
  .
docker run -d -p 4000:4000 -v ./data:/data -e PUBLIC_URL=https://lentraide.app lentraide
```

`PUBLIC_URL` is needed at build time (the client ID is generated with it) and at runtime. The `VITE_*` variables (see `.env.example`) are only read at build time. The `/data` volume keeps the agent key and the users who registered the app: back it up.

For the English version, build with `VITE_APP_LANG=en` and `VITE_APP_NAME="Mutual Aid"`, and give the name to the Pod providers in `data/settings.json`:

```json
{ "name": "Mutual Aid" }
```

The `MAINTENANCE`, `MAINTENANCE_PREVIEW_CODE` and `BANNER_MESSAGE` variables are read when the container starts.
