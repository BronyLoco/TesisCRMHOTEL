# Usamos una imagen ligera de Node
FROM node:18-alpine

# Creamos el directorio de trabajo
WORKDIR /usr/src/app

# Copiamos los archivos de dependencias
COPY package*.json ./

# Instalamos dependencias (incluyendo devDependencies para Jest)
RUN npm install

# Copiamos el resto del código
COPY . .

# Exponemos el puerto del servicio
EXPOSE 3003

# Comando para iniciar (usamos nodemon en desarrollo si lo tienes en package.json)
CMD ["npm", "start"]