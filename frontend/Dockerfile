# Frontend Dockerfile
# - dev target: Vite dev server (fast rebuilds)
# - default/final: Vite preview for built assets

FROM node:20-bookworm-slim AS deps
WORKDIR /app
# Do not copy `package-lock.json` from the host. If it was generated on macOS,
# Rollup's platform optional dependency can be pinned to darwin and break in Linux.
COPY package.json ./
RUN npm install --no-audit --no-fund

FROM deps AS builder
COPY . .
RUN npm run build

FROM deps AS dev
COPY . .
EXPOSE 5173
CMD ["npm","run","dev","--","--host","0.0.0.0","--port","5173","--strictPort"]

FROM node:20-bookworm-slim AS preview
WORKDIR /app
COPY --from=builder /app ./
EXPOSE 5173
CMD ["npm","run","preview","--","--host","0.0.0.0","--port","5173"]
