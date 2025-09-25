FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (including dev dependencies for testing utilities)
RUN npm ci --production=false

# Copy source code
COPY . .

# Create directory for test reports
RUN mkdir -p /app/test-reports

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:5000/api/health || exit 1

# Install curl for health check
RUN apk add --no-cache curl

# Start command
CMD ["npm", "start"]