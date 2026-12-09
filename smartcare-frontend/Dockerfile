# syntax=docker/dockerfile:1

# ---- build stage: compile the React app ------------------------------------
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Vite bakes these in at build time. "/api" = same origin (nginx proxies it to the gateway).
ARG VITE_USE_MOCK=false
ARG VITE_API_URL=/api
ENV VITE_USE_MOCK=$VITE_USE_MOCK \
    VITE_API_URL=$VITE_API_URL
RUN npm run build

# ---- run stage: tiny non-root nginx -----------------------------------------
FROM nginxinc/nginx-unprivileged:stable-alpine
# nginx replaces ${API_UPSTREAM} / ${DNS_RESOLVER} in this template at container start
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
ENV API_UPSTREAM=http://gateway:8080 \
    DNS_RESOLVER=127.0.0.11
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
