FROM node:20-bookworm-slim AS build

WORKDIR /app

ENV CI=true

COPY package*.json ./
RUN npm install

COPY prisma ./prisma
COPY tsconfig.json tsconfig.build.json ./
COPY src ./src

RUN npm run prisma:generate
RUN npm run build

FROM node:20-bookworm-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm install --omit=dev

COPY prisma ./prisma
COPY --from=build /app/dist ./dist

RUN npm run prisma:generate

EXPOSE 3000

CMD ["sh", "-c", "npm run prisma:migrate:deploy && npm run start:prod"]
