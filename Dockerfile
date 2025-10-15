# Root Dockerfile for tools (optional)
FROM node:20-alpine
WORKDIR /app
COPY packages/tools/package.json .
RUN npm ci --only=production
COPY packages/tools/src ./src
CMD ["npm", "start"]