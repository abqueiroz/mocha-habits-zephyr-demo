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
# filtered install. The token comes in one of two ways:
# - a BuildKit secret `node_auth_token`, mounted as a file for this one RUN
#   and never written into a layer: docker compose, or a Render Secret File
#   (Render mounts those at /etc/secrets/<name>);
# - else the build argument NODE_AUTH_TOKEN: a Render environment variable,
#   which Render passes to `docker build` as a build arg. It stays in this
#   build stage only; the final image below copies the bundle, not the stage.
# Whitespace is stripped, since a pasted token often ends in a newline, which
# breaks the auth header. The user-level .npmrc holds the `${NODE_AUTH_TOKEN}`
# placeholder, not the token (pnpm expands it only there).
ARG NODE_AUTH_TOKEN
RUN --mount=type=secret,id=node_auth_token,dst=/etc/secrets/node_auth_token \
  if [ -s /etc/secrets/node_auth_token ]; then \
    NODE_AUTH_TOKEN="$(cat /etc/secrets/node_auth_token)"; \
  fi \
  && export NODE_AUTH_TOKEN="$(printf '%s' "$NODE_AUTH_TOKEN" | tr -d '[:space:]')" \
  && if [ -z "$NODE_AUTH_TOKEN" ]; then \
    echo 'Missing NODE_AUTH_TOKEN (a GitHub token with read:packages): set it as a build secret or a build argument.' >&2; exit 1; \
  fi \
  && printf '//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}\n' > /root/.npmrc \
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
