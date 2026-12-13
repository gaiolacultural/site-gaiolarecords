FROM node:20-slim

# Dependências de build para better-sqlite3
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY conexao-gaiola/package*.json ./
RUN npm install --omit=dev

COPY conexao-gaiola/ ./

# Diretório persistente para o SQLite no EasyPanel
RUN mkdir -p /app/data

ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/app/data/database.sqlite

EXPOSE 3000

CMD ["node", "server.js"]
