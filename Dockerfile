# Production Dockerfile for SoundCraft Studio API (Render backend: FFmpeg & QPDF)
FROM node:22-alpine
WORKDIR /app

# Install FFmpeg, QPDF, and DejaVu fonts + fontconfig for video drawtext watermarks
RUN apk add --no-cache ffmpeg qpdf ttf-dejavu fontconfig

# Install Server Dependencies
COPY server/package*.json ./server/
RUN cd server && npm ci --omit=dev

# Copy Server Source Code (test scripts excluded via .dockerignore)
COPY server/ ./server/

# Prepare writable ephemeral directories owned by non-root node user
RUN mkdir -p /app/server/uploads /app/server/outputs && chown -R node:node /app/server

ENV NODE_ENV=production
ENV PORT=5000
EXPOSE 5000

USER node

CMD ["node", "server/index.js"]
