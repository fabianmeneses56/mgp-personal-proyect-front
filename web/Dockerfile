FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Mismo dominio que la web: el Caddy del VPS redirige /api al backend (sin CORS).
ENV VITE_API_URL=/api
# Lo pasa docker-compose.yml desde web/.env. Vite lo deja escrito en el bundle.
ARG VITE_BUCKET_URL
RUN npm run build

FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
EXPOSE 80
