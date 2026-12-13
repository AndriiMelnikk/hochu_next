# syntax=docker/dockerfile:1
# Образ фронтенду Шукаю (Next.js standalone). Збирається в GitHub Actions, не на VPS.

FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --no-audit --no-fund

FROM node:22-bookworm-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* вшиваються в бандл під час збірки — передаються як build-args
ARG NEXT_PUBLIC_API_BASE_URL=https://shukayu.com.ua/backend
ARG NEXT_PUBLIC_SITE_URL=https://shukayu.com.ua
ARG NEXT_PUBLIC_GTM_ID
ARG NEXT_PUBLIC_LOGO_URL
ARG NEXT_PUBLIC_SOCIAL_PROFILES
ARG NEXT_PUBLIC_UI_KIT
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_GTM_ID=$NEXT_PUBLIC_GTM_ID \
    NEXT_PUBLIC_LOGO_URL=$NEXT_PUBLIC_LOGO_URL \
    NEXT_PUBLIC_SOCIAL_PROFILES=$NEXT_PUBLIC_SOCIAL_PROFILES \
    NEXT_PUBLIC_UI_KIT=$NEXT_PUBLIC_UI_KIT \
    NEXT_OUTPUT=standalone \
    NEXT_TELEMETRY_DISABLED=1

RUN npm run build

FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

# Версія образу (задає GitHub Actions) — видно в /version і в docker inspect
ARG APP_VERSION=dev
ARG APP_COMMIT=
ARG APP_BUILT_AT=
ENV APP_VERSION=$APP_VERSION \
    APP_COMMIT=$APP_COMMIT \
    APP_BUILT_AT=$APP_BUILT_AT

USER node
EXPOSE 3000
CMD ["node", "server.js"]
