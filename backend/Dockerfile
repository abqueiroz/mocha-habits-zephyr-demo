# Build context: the repository root (the API depends on frontend/shared/api-types).
#   docker build -f backend/Dockerfile .
FROM node:24-alpine AS build
WORKDIR /repo
RUN npm install -g pnpm@12.23.0
# Manifests first, so a code change doesn't reinstall dependencies.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY backend/package.json backend/
COPY frontend/shared/api-types/package.json frontend/shared/api-types/
# The API does not use the design system, but the workspace lockfile lists it
# (a private GitHub Packages tarball) and pnpm reads its metadata even for a
# filtered install. The token arrives as a BuildKit secret: present for this
# one RUN, never written into a layer. The user-level .npmrc holds the
# `${NODE_AUTH_TOKEN}` placeholder, not the token (pnpm expands it only there).
RUN --mount=type=secret,id=node_auth_token,env=NODE_AUTH_TOKEN \
  printf '//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}\n' > /root/.npmrc \
  && pnpm install --frozen-lockfile --filter @mocha-demo/backend... \
  && rm /root/.npmrc
COPY frontend/shared/api-types frontend/shared/api-types
COPY backend backend
RUN pnpm --filter @mocha-demo/api-types build \
  && pnpm --filter @mocha-demo/backend build \
  && pnpm --filter @mocha-demo/backend bundle

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
# The bundle carries its dependencies: no node_modules in the image.
# package.json only marks the files as ES modules.
COPY --from=build /repo/backend/package.json ./
COPY --from=build /repo/backend/bundle ./bundle
COPY --from=build /repo/backend/drizzle ./drizzle
USER node
EXPOSE 3333
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3333/api/health/live || exit 1
CMD ["node", "--enable-source-maps", "bundle/main.js"]
