# Build stage for all micro frontend apps
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json yarn.lock ./
COPY projects/riverAnalysis/package.json ./projects/riverAnalysis/
COPY projects/*/package.json ./projects/*/

# Install dependencies
RUN yarn install --frozen-lockfile

# Copy source code
COPY . .

# Build all micro frontend apps
RUN yarn workspace riverAnalysis build

# Production stage
FROM nginx:alpine

# Install necessary packages
RUN apk add --no-cache curl

# Copy built assets from builder stage
COPY --from=builder /app/projects/riverAnalysis/dist /usr/share/nginx/html/riverAnalysis

# Copy nginx configuration
COPY default.conf /etc/nginx/conf.d/default.conf

# Create health check endpoint
RUN echo "healthy" > /usr/share/nginx/html/health

# Expose port
EXPOSE 8087

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8087/health || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
