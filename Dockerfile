# MOD: one service — engine (API + SSE) also serves the built host apps from the same origin.
FROM node:22-slim
WORKDIR /app

# Install workspace deps (dev deps included: vite builds the apps, tsx runs the engine).
COPY package.json package-lock.json ./
COPY apps/engine/package.json apps/engine/
COPY apps/hosts/package.json apps/hosts/
COPY apps/site/package.json apps/site/
COPY apps/deck/package.json apps/deck/
COPY packages/contract/package.json packages/contract/
COPY packages/kit/package.json packages/kit/
COPY packages/sdk/package.json packages/sdk/
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

ENV NODE_ENV=production
# data/ holds SQLite + demo actor ids; mount a volume here to keep the registry across deploys.
EXPOSE 8080
CMD ["npx", "tsx", "apps/engine/src/index.ts"]
