FROM node:24-slim AS base
WORKDIR /app
# Where Next.js finds FastAPI: "backend" is its service name in compose.yaml.
ENV API_ORIGIN=http://backend:8000 NEXT_TELEMETRY_DISABLED=1

FROM base AS build
# Dependencies come first, so a code change does not reinstall them.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# The final image holds only the built server, not node_modules or source code.
FROM base
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000

COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public

USER node
CMD ["node", "server.js"]
