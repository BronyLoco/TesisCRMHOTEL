# Usamos una versión ligera de Node
FROM node:20-alpine

# Crear directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias (solo producción para ahorrar espacio)
RUN npm install

# Copiar el resto del código
COPY . .

# Exponer el puerto que definimos en app.js
EXPOSE 3005

# Comando para iniciar el servicio
CMD ["npm", "start"]