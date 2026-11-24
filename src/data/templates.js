(function (globalScope) {
  const DOCKERFILE_TEMPLATES = {
    laravel: `# Multi-stage Dockerfile template for Laravel / PHP-FPM + Nginx friendly image.
# Simpan di root repository sebagai \`Dockerfile\`.

FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install \\
    --no-dev \\
    --no-interaction \\
    --prefer-dist \\
    --no-progress \\
    --optimize-autoloader \\
    --no-scripts

FROM node:20-alpine AS frontend
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY resources ./resources
COPY vite.config.* ./
COPY . .
RUN npm run build

FROM php:8.3-fpm-alpine AS runtime
WORKDIR /var/www/html

RUN docker-php-ext-install pdo pdo_mysql opcache

COPY --from=vendor /app/vendor ./vendor
COPY . .
COPY --from=frontend /app/public/build ./public/build

RUN chown -R www-data:www-data storage bootstrap/cache

USER www-data
EXPOSE 9000
CMD ["php-fpm"]`,

    nodejs: `# Multi-stage Dockerfile template for Node.js (NestJS / Express).
# Simpan di root repository sebagai \`Dockerfile\`.

FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm install

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist

USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "dist/main.js"]`,

    go: `# Multi-stage Dockerfile template for Go (Fiber).
# Simpan di root repository sebagai \`Dockerfile\`.

FROM golang:1.23-alpine AS build
WORKDIR /src
RUN apk add --no-cache git ca-certificates
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/app ./...

FROM gcr.io/distroless/static-debian12 AS runtime
COPY --from=build /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/
COPY --from=build /out/app /app
EXPOSE 8080
USER nonroot:nonroot
ENTRYPOINT ["/app"]`,
  };

  const GITLEAKS_TEMPLATE = `# Konfigurasi default gitleaks dari shared-library.
# Aktif otomatis bila useBundledConfig: true, atau simpan di root repo sebagai gitleaks.toml.

title = "shared-library default gitleaks config"

[extend]
useDefault = true

[allowlist]
description = "Global allowlist"
paths = [
    '''(?i)\\.lock$''',
    '''(?i)go\\.sum$''',
    '''(?i)package-lock\\.json$''',
    '''(?i)composer\\.lock$''',
    '''(?i).*_test\\.go$''',
    '''(?i)testdata/''',
    '''(?i)\\.env\\.example$''',
]
regexTarget = "match"`;

  const api = { DOCKERFILE_TEMPLATES, GITLEAKS_TEMPLATE };
  globalScope.JenkinsTemplates = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
