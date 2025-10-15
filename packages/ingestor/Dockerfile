FROM node:20-alpine
WORKDIR /app
COPY package.json .
RUN npm install  # Changed from npm ci --only=production
COPY src ./src
COPY tsconfig.json .
RUN npm run build
CMD ["npm", "start"]