FROM node:18-alpine

WORKDIR /app

# Instalamos dependencias primero para aprovechar el caché de capas
COPY package*.json ./
RUN npm install

# Copiamos el resto del código
COPY . .

EXPOSE 3006

CMD ["npm", "start"]