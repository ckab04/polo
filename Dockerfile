# ── Frontend build ────────────────────────────────────────────
FROM node:22-slim AS frontend-build
WORKDIR /app/polo-logistique
COPY polo-logistique/package.json polo-logistique/package-lock.json ./
RUN npm ci
COPY polo-logistique/ ./
RUN npm run build

# ── Backend build ─────────────────────────────────────────────
FROM node:22-slim AS backend-build
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app/polo-logistique-api
COPY polo-logistique-api/package.json polo-logistique-api/package-lock.json ./
RUN npm ci --legacy-peer-deps
COPY polo-logistique-api/ ./
RUN npm run build
RUN npm prune --omit=dev --legacy-peer-deps

# ── Runtime ────────────────────────────────────────────────────
FROM node:22-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY --from=backend-build /app/polo-logistique-api/node_modules ./polo-logistique-api/node_modules
COPY --from=backend-build /app/polo-logistique-api/dist ./polo-logistique-api/dist
COPY --from=backend-build /app/polo-logistique-api/package.json ./polo-logistique-api/package.json
COPY --from=frontend-build /app/polo-logistique/dist ./polo-logistique/dist

WORKDIR /app/polo-logistique-api
EXPOSE 3000
CMD ["node", "dist/main.js"]
