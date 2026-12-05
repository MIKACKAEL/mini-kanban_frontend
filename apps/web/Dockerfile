# syntax=docker/dockerfile:1

FROM node:24-bookworm-slim AS deps
WORKDIR /app
# Même résilience réseau que l'API : `npm ci` est la seule étape qui télécharge
# réellement les paquets, un `ECONNRESET` transitoire ne doit pas casser le build.
ENV npm_config_fetch_retries=8 \
    npm_config_fetch_retry_mintimeout=20000 \
    npm_config_fetch_retry_maxtimeout=180000 \
    npm_config_fetch_timeout=600000 \
    npm_config_maxsockets=4 \
    npm_config_audit=false \
    npm_config_fund=false
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    attempt=1; \
    until npm ci --no-audit --no-fund; do \
        if [ "$attempt" -ge 3 ]; then \
            echo "npm ci a échoué après ${attempt} tentatives (réseau)." >&2; \
            exit 1; \
        fi; \
        attempt=$((attempt + 1)); \
        echo "npm ci a échoué, nouvelle tentative ${attempt}/3 dans 5s..." >&2; \
        sleep 5; \
    done

FROM node:24-bookworm-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Les variables NEXT_PUBLIC_* sont intégrées au bundle lors du build :
# il faut donc passer l'URL de l'API au moment de la construction.
ARG NEXT_PUBLIC_API_URL=http://localhost:3001
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN npm run build

FROM node:24-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
