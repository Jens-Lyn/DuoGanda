# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json ./
COPY client/package.json client/
COPY server/package.json server/
COPY shared/package.json shared/

# Install dependencies
RUN npm install

# Copy source
COPY . .

# Generate Prisma client
RUN npx prisma generate --schema=server/prisma/schema.prisma

# Build all workspaces
RUN npm run build --workspace=shared || true
RUN npm run build --workspace=client
RUN npm run build --workspace=server || true

# Stage 2: Production
FROM node:20-alpine

WORKDIR /app

# Copy built assets and dependencies
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/client/dist ./client/dist
COPY --from=builder /app/server/src ./server/src
COPY --from=builder /app/server/prisma ./server/prisma
COPY --from=builder /app/shared/src ./shared/src
COPY --from=builder /app/package.json ./

# Install production dependencies only
RUN npm install --omit=dev --workspace=server

ENV NODE_ENV=production
ENV PORT=3001

EXPOSE 3001

CMD ["npx", "tsx", "server/src/index.ts"]
