# ---- Build Stage ----
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY tsconfig.json ./
COPY src/ ./src/
RUN npx tsc -p tsconfig.json --outDir dist || true

# ---- Production Stage ----
FROM node:20-alpine
WORKDIR /app

RUN addgroup -S loop && adduser -S loop -G loop
USER loop

COPY --from=builder /app/dist/ ./dist/
COPY --from=builder /app/node_modules/ ./node_modules/
COPY package.json ./

ENV NODE_ENV=production
ENV PORT=3000
ENV WS_PORT=3001

EXPOSE 3000 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/v1/system/health || exit 1

CMD ["node", "dist/index.js"]
