FROM node:20-alpine AS base

# Install pnpm & turbo
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable pnpm
RUN apk update && apk add --no-cache libc6-compat

# Build stage - Extract the exact workspace needed
FROM base AS builder
WORKDIR /app
RUN pnpm install -g turbo
COPY . .
ARG PROJECT_NAME
RUN turbo prune --scope=${PROJECT_NAME} --docker

# Installer stage - Install deps and build the project
FROM base AS installer
WORKDIR /app
ARG PROJECT_NAME
COPY .gitignore .gitignore
COPY --from=builder /app/out/json/ .
COPY --from=builder /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
RUN pnpm install --frozen-lockfile

# Copy source code and build
COPY --from=builder /app/out/full/ .
COPY tsconfig.base.json ./tsconfig.base.json
ARG PROJECT_NAME
# Build the application
RUN pnpm turbo run build --filter=${PROJECT_NAME}

# Runner stage
FROM base AS runner
WORKDIR /app
ARG PROJECT_NAME
ENV PROJECT_NAME=${PROJECT_NAME}
ENV NODE_ENV=production

# Don't run production as root
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nestjs

COPY --from=installer --chown=nestjs:nodejs /app .

USER nestjs

# The container will run the start command for the specific app
CMD pnpm --filter=${PROJECT_NAME} start
