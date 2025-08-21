# Multi-stage build for production optimization

# Stage 1: Build React app
FROM node:18-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci --only=production
COPY client/ ./
RUN npm run build

# Stage 2: Build server
FROM node:18-alpine AS server-build
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Stage 3: Production image
FROM node:18-alpine AS production
WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S friendbook -u 1001

# Copy server dependencies
COPY --from=server-build /app/node_modules ./node_modules

# Copy server code
COPY --chown=friendbook:nodejs . .

# Copy built client
COPY --from=client-build --chown=friendbook:nodejs /app/client/build ./client/build

# Create uploads directory
RUN mkdir -p uploads/posts uploads/profiles && \
    chown -R friendbook:nodejs uploads

# Switch to non-root user
USER friendbook

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js

# Start the application
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server.js"]
