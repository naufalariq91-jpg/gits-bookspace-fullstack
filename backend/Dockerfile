FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
COPY prisma ./prisma
RUN npm install --no-audit --no-fund && npm run generate
COPY src ./src
COPY tests ./tests
EXPOSE 4000
CMD ["sh", "-c", "npm run migrate && npm run seed && npm start"]
