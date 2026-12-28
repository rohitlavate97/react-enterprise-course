# syntax=docker/dockerfile:1
# My-Ekart admin: a static SPA, built with Node and served by nginx.

FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
# Public build-time values (Phase 19 §5). The DSN only allows sending events.
ARG VITE_SENTRY_DSN=""
ARG VITE_RELEASE="admin@0.1.0"
ENV VITE_SENTRY_DSN=$VITE_SENTRY_DSN VITE_RELEASE=$VITE_RELEASE VITE_API_MOCKING=false
RUN npm run build && find dist -name '*.map' -delete   # maps go to Sentry in CI, not to visitors

FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
