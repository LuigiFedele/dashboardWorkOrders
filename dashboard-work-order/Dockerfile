FROM node:22

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build && npm install -g serve

EXPOSE 3000

CMD ["serve", "-s", "build", "-l", "3000"]
