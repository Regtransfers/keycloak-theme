# syntax=docker/dockerfile:1
# The release image: the three provider jars Keycloak loads, and nothing that runs as a server.
# Keycloak's init container runs this image, which copies the jars into the volume mounted at /theme.
# How it is released: docs/releasing.md.

FROM node:20-bookworm-slim AS node

# Node and Maven together: the theme build is npm plus keycloakify, which packs its jars with Maven.
FROM maven:3.9-eclipse-temurin-21 AS build
# check-build.mjs reads the jars with unzip.
RUN apt-get update -q && apt-get install -y -q --no-install-recommends unzip && rm -rf /var/lib/apt/lists/*
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm test
RUN npm run build-keycloak-theme \
    && node scripts/check-build.mjs --jar dist_keycloak/keycloak-theme-for-kc-all-other-versions.jar

FROM maven:3.9-eclipse-temurin-21 AS provider
COPY keycloak-provider /src
RUN mvn -B -f /src/pom.xml clean package

# Only built by scripts/verify-image.sh. Keep the version equal to @playwright/test in package-lock.json.
FROM mcr.microsoft.com/playwright:v1.63.0-noble AS e2e
WORKDIR /src
COPY --from=build /src /src
ENV CI=1

FROM alpine:3.24@sha256:f59abe656b692d901e184be3445e084786602108599d2a51d229c0f5a48c71bf AS release
# Made first: ADD and COPY would otherwise give the folder their file mode, and no one could open it.
RUN mkdir -m 0755 /providers
# Customer sign-in depends on this provider (the email one-time code). Changing the version can change
# sign-in behaviour, so read its release notes first. The checksum must change with it.
ADD --checksum=sha256:cf39e6b2c7f640af09d4a983554f1bd38aec3283313be25af40f58fe078fd5b7 --chmod=0644 \
    https://repo1.maven.org/maven2/io/phasetwo/keycloak/keycloak-magic-link/0.75/keycloak-magic-link-0.75.jar \
    /providers/keycloak-magic-link.jar
COPY --from=build --chmod=0644 /src/dist_keycloak/keycloak-theme-for-kc-all-other-versions.jar /providers/keycloak-theme.jar
COPY --from=provider --chmod=0644 /src/target/regtransfers-keycloak-provider.jar /providers/regtransfers-keycloak-provider.jar
USER 10001
CMD ["sh", "-c", "cp /providers/*.jar /theme/ && sha256sum /theme/*.jar"]
