# Bangun situs statis Astro, lalu sajikan dengan nginx (dipakai Dokploy).
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Opsional, isi sebagai Build Args di Dokploy. Kosong = tanpa Umami.
ARG PUBLIC_UMAMI_SRC=
ARG PUBLIC_UMAMI_WEBSITE_ID=
# Artikel dibaca dari Shazydoc saat build. Tokennya build secret, jadi tidak tersimpan di image.
# Wajib: tanpa token, build berhenti dan situs yang sedang tayang tidak diganti.
RUN --mount=type=secret,id=SHAZYDOC_TOKEN \
    SHAZYDOC_TOKEN="$(cat /run/secrets/SHAZYDOC_TOKEN 2>/dev/null)" SHAZYDOC_REQUIRED=1 \
    PUBLIC_UMAMI_SRC="$PUBLIC_UMAMI_SRC" PUBLIC_UMAMI_WEBSITE_ID="$PUBLIC_UMAMI_WEBSITE_ID" npm run build

FROM nginx:1.28-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s CMD wget -qO /dev/null http://127.0.0.1/healthz || exit 1
