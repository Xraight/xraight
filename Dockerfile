FROM node:22-alpine

WORKDIR /app

COPY package.json ./
COPY src ./src
COPY data ./data

CMD ["sh", "-c", "node src/generate.mjs && node src/verify.mjs"]
