# Stage 1: Build
FROM node:20 AS builder


# Set working directory
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Build TypeScript project
RUN npm run build

# Stage 2: Production
FROM node:20-slim AS production

# Create non-root user
RUN useradd -m appuser

# Set working directory
WORKDIR /app

# Copy only built files and node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/.env ./
# Use non-root user
USER appuser

# Set the default command
CMD ["node", "dist/src/main.js"]