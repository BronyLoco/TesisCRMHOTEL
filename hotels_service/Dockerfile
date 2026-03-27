# 1. Usamos una imagen ligera de Node.js
FROM node:18-alpine

# 2. Creamos el directorio de trabajo dentro del contenedor
WORKDIR /app

# 3. Copiamos los archivos de dependencias primero (optimiza el cache de Docker)
COPY package*.json ./

# 4. Instalamos las dependencias
RUN npm install

# 5. Copiamos el resto del código de la carpeta local a /app
COPY . .

# 6. Exponemos el puerto que usa Express
EXPOSE 3002

# 7. Comando para arrancar el servicio
CMD ["node", "src/app.js"]