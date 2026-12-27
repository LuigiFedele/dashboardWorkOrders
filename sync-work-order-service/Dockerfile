FROM node:22

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npx prisma generate && npm run build

EXPOSE 8080

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main"]
