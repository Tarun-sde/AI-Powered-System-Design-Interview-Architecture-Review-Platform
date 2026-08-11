# Multi-stage: dev target keeps the toolchain for watch mode, prod ships dist only.
FROM node:24-alpine AS deps
WORKDIR /app
# argon2 has a native component; alpine needs a toolchain to build it if no prebuilt matches.
RUN apk add --no-cache python3 make g++
COPY package*.json ./
RUN npm ci

FROM deps AS dev
COPY . .
CMD ["npm", "run", "start:dev"]

FROM deps AS build
COPY . .
RUN npm run build

FROM node:24-alpine AS prod
WORKDIR /app
ENV NODE_ENV=production
RUN apk add --no-cache python3 make g++
COPY package*.json ./
RUN npm ci --omit=dev && apk del python3 make g++
COPY --from=build /app/dist ./dist
COPY migrations ./migrations
EXPOSE 3000
CMD ["node", "dist/main"]
